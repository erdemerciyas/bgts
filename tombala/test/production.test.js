const { test } = require('node:test');
const assert = require('node:assert/strict');
const nodemailer = require('nodemailer');
const { create } = require('../server');
for (const path of ['', '/tombala', '/tr/tombala'])
  test(
    (path || '/') +
      ' Üretim modunda kod yalnızca e-posta taşıyıcısına gider ve oturum HTTPS gerektirir',
    async (t) => {
      let sent;
      t.mock.method(nodemailer, 'createTransport', (opts) => {
        assert.equal(opts.requireTLS, true);
        return {
          sendMail: async (mail) => {
            sent = mail;
          },
        };
      });
      const origin = 'https://bgts.com';
      const s = create({
        NODE_ENV: 'production',
        PUBLIC_URL: origin + path,
        DB_PATH: ':memory:',
        ADMIN_EMAILS: 'test@bgts.com',
        SMTP_HOST: 'example.org',
        SMTP_USER: 'test',
        SMTP_PASS: 'mock',
        SMTP_FROM: 'test@bgts.com',
      });
      const server = s.app.listen(0, '127.0.0.1');
      await new Promise((r) => server.once('listening', r));
      t.after(() => {
        s.close();
        server.close();
        server.closeAllConnections();
      });
      const host = 'http://127.0.0.1:' + server.address().port;
      const base = host + path + '/api/';
      const home = await fetch(host + path, { redirect: 'manual' });
      assert.equal(home.status, 200);
      assert((await home.text()).includes('<base href="' + path + '/"'));
      if (path) {
        for (const suffix of ['/', '/api/me', '/app.js', '/health', '/tombala2/api/me'])
          assert.equal((await fetch(host + suffix)).status, 404);
        assert.equal(
          (
            await fetch(base + 'code', {
              method: 'POST',
              headers: { origin: origin + path, 'content-type': 'application/json', 'x-bgts': '1' },
              body: '{}',
            })
          ).status,
          403,
        );
      }
      for (const suffix of [
        '/health',
        '/vendor/three.module.js',
        '/style.css',
        '/ses/90.mp3',
        '/index.html',
      ]) {
        const response = await fetch(host + path + suffix);
        assert.equal(response.status, 200, suffix);
        await response.arrayBuffer();
      }
      const post = (name, data) =>
        fetch(base + name, {
          method: 'POST',
          headers: { origin, 'x-bgts': '1', 'content-type': 'application/json' },
          body: JSON.stringify(data),
        });
      const r = await (await post('code', { email: 'test@bgts.com' })).json();
      assert.deepEqual(Object.keys(r), ['challenge']);
      assert.equal(sent.to, 'test@bgts.com');
      const code = sent.text.match(/[0-9]{6}/)[0];
      const response = await post('verify', { challenge: r.challenge, code });
      assert.equal(response.status, 200);
      const cookie = response.headers.get('set-cookie');
      for (const part of [
        path ? '__Secure-bgts-tombala=' : '__Host-bgts=',
        'Path=' + (path || '/'),
        'Secure',
        'HttpOnly',
        'SameSite=Strict',
      ])
        assert(cookie.includes(part));
      assert((await response.json()).me.mod);
      const headers = { cookie: cookie.split(';')[0] };
      const qr = await (await fetch(base + 'qr', { headers })).json();
      assert.equal(qr.url, origin + path);
      assert(qr.image.startsWith('data:image/png'));
    },
  );
test('Yayın adresi başka bir sunucuya veya sorguya dönüşemez', () => {
  for (const PUBLIC_URL of [
    'http://bgts.com/tombala',
    'https://foo@bgts.com/tombala',
    'https://bgts.com//a',
    'https://bgts.com/a/../b',
    'https://bgts.com/tombala?x',
    'https://bgts.com/tombala#x',
  ])
    assert.throws(() => create({ PUBLIC_URL, DB_PATH: ':memory:' }), /PUBLIC_URL/);
});
test('Hatalı kayıt tüm işlemi geri alır', () => {
  const fs = require('node:fs'),
    path = require('node:path'),
    os = require('node:os');
  const file = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'bgts-rollback-')), 'db.sqlite');
  const db = require('../store').open(file);
  const g = require('../game').initial();
  const end = { ...g, round: 1, phase: 'end' };
  db.save(end, g, false, 1);
  const prev = db.history();
  // Aynı tura ikinci sonuç eklenemez. Bu hata game güncellemesini de geri almalı.
  assert.throws(() => db.save({ ...end, wins: [{}] }, g, false, 2));
  assert.deepEqual(db.history(), prev);
  db.close();
  const restored = require('../store').open(file);
  assert.deepEqual(restored.game, end);
  restored.close();
});
