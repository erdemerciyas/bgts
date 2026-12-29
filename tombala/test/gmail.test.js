const { test } = require('node:test');
const assert = require('node:assert/strict');
const { OAuth2Client } = require('google-auth-library');
const { create } = require('../server');
const origin = 'https://bgts.com';
const env = {
  NODE_ENV: 'production',
  PUBLIC_URL: origin + '/tombala',
  DB_PATH: ':memory:',
  ADMIN_EMAILS: 'yonetici@bgts.com',
  GMAIL_CLIENT_ID: 'mock-id',
  GMAIL_CLIENT_SECRET: 'mock-secret',
  GMAIL_REFRESH_TOKEN: 'mock-refresh',
  GMAIL_USER: 'sender@example.org',
};
test('Eksik Gmail ayarlarıyla sunucu açılmaz, demo ve SMTP moduna dönmez', () => {
  assert.throws(() => create({ ...env, GMAIL_USER: '' }), /Gmail/);
  assert.throws(() => create({ ...env, MAIL_PROVIDER: 'gmail', GMAIL_REFRESH_TOKEN: '' }), /Gmail/);
  assert.throws(() => create({ GMAIL_CLIENT_ID: 'mock-id' }), /PUBLIC_URL/);
});
test('Gmail API üzerinden kod üretimi, hata, tekrar deneme ve personel oturumu', async (t) => {
  const calls = [];
  t.mock.method(OAuth2Client.prototype, 'request', async function (opts) {
    calls.push({ opts, token: this.credentials.refresh_token });
    if (calls.length === 1)
      throw Object.assign(new Error('mock-refresh'), { response: { status: 429 } });
    return { data: { id: 'mock-id' } };
  });
  const log = t.mock.method(console, 'error', () => {});
  const s = create(env);
  const server = s.app.listen(0, '127.0.0.1');
  t.after(() => {
    s.close();
    server.close();
    server.closeAllConnections();
  });
  await new Promise((r) => server.once('listening', r));
  const post = (name, data) =>
    fetch('http://127.0.0.1:' + server.address().port + '/tombala/api/' + name, {
      method: 'POST',
      headers: { origin, 'x-bgts': '1', 'content-type': 'application/json' },
      body: JSON.stringify(data),
    });
  const email = 'personel@bgts.com.tr';
  assert.equal((await post('code', { email: 'personel@example.org' })).status, 400);
  assert.equal(calls.length, 0);
  const failed = await post('code', { email });
  assert.equal(failed.status, 503);
  assert.deepEqual(Object.keys(await failed.json()), ['error']);
  assert.deepEqual(log.mock.calls[0].arguments, ['Kod gönderilemedi', 429]);
  const response = await post('code', { email });
  const issued = await response.json();
  assert.deepEqual(Object.keys(issued), ['challenge']);
  assert.equal(calls.length, 2);
  const { opts, token } = calls[1];
  assert.equal(token, env.GMAIL_REFRESH_TOKEN);
  assert.equal(opts.method, 'POST');
  assert.equal(opts.url, 'https://gmail.googleapis.com/gmail/v1/users/me/messages/send');
  assert.match(opts.data.raw, /^[A-Za-z0-9_-]+$/);
  const [headers, body] = Buffer.from(opts.data.raw, 'base64url').toString().split('\r\n\r\n');
  assert(headers.includes('To: ' + email));
  assert(headers.includes('<' + env.GMAIL_USER + '>'));
  const text = Buffer.from(body, 'base64').toString();
  const code = text.match(/kodun (\d{6})/)[1];
  assert(text.includes('5 dakika'));
  const input = { challenge: issued.challenge, code };
  const verified = await post('verify', input);
  assert.equal(verified.status, 200);
  assert.equal((await verified.json()).me.mod, false);
  assert.equal((await post('verify', input)).status, 401);
  assert.equal((await post('code', { email })).status, 429);
});
