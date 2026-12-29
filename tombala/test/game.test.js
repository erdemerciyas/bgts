const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs'),
  path = require('node:path'),
  os = require('node:os');
const { initial, apply, tick, makeCard, rowsDone } = require('../game');
const { open } = require('../store');
const { create } = require('../server');
const admin = { id: 'mod', mod: true },
  user = { id: 'user' };
function setup() {
  const g = initial();
  const act = (u, type, props = {}) => apply(g, u, { type, round: g.round, ...props }, 1000);
  act(user, 'join', { name: 'Deniz' });
  act(admin, 'deal', { interval: 3 });
  return { g, act };
}
test('Kart kuralları ve çinko', () => {
  for (let i = 0; i < 1000; i++) {
    const card = makeCard();
    assert.equal(new Set(card.filter(Boolean)).size, 15);
    for (let j = 0; j < 9; j++) {
      const col = [card[j], card[j + 9], card[j + 18]].filter(Boolean);
      assert(
        col.length &&
          col.every(
            (n, k) =>
              n >= Math.max(1, j * 10) &&
              n <= (j === 8 ? 90 : j * 10 + 9) &&
              (!k || n > col[k - 1]),
          ),
      );
    }
    for (let r = 0; r < 3; r++) {
      assert.equal(card.slice(9 * r, 9 * r + 9).filter(Boolean).length, 5);
      assert.equal(rowsDone({ card, marks: card.slice(0, 9 * r) }), r);
    }
  }
});
test('Yetki, tur, çekiliş, kart ve mükerrer işaret doğrulaması', () => {
  const { g, act } = setup();
  const n = g.players.user.card.find(Boolean);
  assert.throws(() => act(user, 'start'), /moderatör/);
  act(admin, 'start');
  assert.equal(tick(g, 5999), false);
  tick(g, 6000);
  assert.throws(() => act(user, 'mark', { n }), /çekilmiş/);
  g.drawn = [n];
  assert.throws(() => act(user, 'mark', { n, round: 0 }), /Tur/);
  const absent = Array.from({ length: 90 }, (_, i) => i + 1).find(
    (x) => !g.players.user.card.includes(x),
  );
  g.drawn.push(absent);
  assert.throws(() => act(user, 'mark', { n: absent }));
  act(user, 'mark', { n });
  assert.throws(() => act(user, 'mark', { n }), /zaten/);
  act(admin, 'pause');
  assert(!tick(g, 40000));
  act(admin, 'resume');
  assert(tick(g, 5000));
  act({ id: 'later' }, 'join', { name: 'Ege' });
  assert(!g.players.later.card);
  assert.throws(() => act({ id: 'later' }, 'mark', { n }));
});
test('Sunucu zamanlayıcısı 90 benzersiz sayıdan sonra 30 saniye bekler', () => {
  const { g, act } = setup();
  act(admin, 'start');
  tick(g, 6000);
  for (let n = 0; n < 90; n++) assert(tick(g, g.nextAt));
  assert.equal(new Set(g.drawn).size, 90);
  assert.equal(g.phase, 'play');
  assert(!tick(g, g.nextAt - 1));
  tick(g, g.nextAt);
  assert.equal(g.phase, 'end');
});
test('Tombala, yeniden açma, rapor ve masa temizliği', (t) => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'bgts-db-')),
    file = path.join(tmp, 'db.sqlite');
  const { g, act } = setup();
  act(admin, 'start');
  tick(g, 6000);
  let db = open(file);
  db.save(g, initial(), false, 1000);
  const prev = structuredClone(g);
  for (const n of g.players.user.card.filter(Boolean)) {
    g.drawn.push(n);
    act(user, 'mark', { n });
  }
  assert.deepEqual(
    g.wins.map((x) => x.at),
    [5, 10, 15],
  );
  db.save(g, prev, false, 2000);
  db.close();
  db = open(file);
  assert.deepEqual(db.game, g);
  assert.equal(db.history()[0].players, 1);
  const end = structuredClone(g);
  act(admin, 'clear');
  db.save(g, end, true, 3000);
  db.close();
  db = open(file);
  assert.deepEqual(db.history(), []);
  assert(!JSON.stringify(db.game).includes('Deniz'));
  db.close();
});
test('Bozuk kaydın içeriği korunur', () => {
  const file = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'bgts-bad-')), 'db.sqlite');
  fs.writeFileSync(file, 'broken');
  assert.throws(() => open(file));
  assert.equal(fs.readFileSync(file, 'utf8'), 'broken');
});
test('Üretim ayarları eksikse demo moduna düşmez', () => {
  assert.throws(() => create({ NODE_ENV: 'production', DB_PATH: ':memory:' }), /PUBLIC_URL/);
  assert.throws(
    () =>
      create({
        NODE_ENV: 'production',
        PUBLIC_URL: 'https://example.org',
        DB_PATH: ':memory:',
        ADMIN_EMAILS: 'admin@bgts.com',
      }),
    /SMTP/,
  );
});
test('Doğrulama kodu, alan adları, oturum ve moderatör yetkisi', async (t) => {
  const s = create({ DB_PATH: ':memory:' }),
    server = s.app.listen(0, '127.0.0.1');
  t.after(() => {
    s.close();
    server.close();
    server.closeAllConnections();
  });
  await new Promise((r) => server.once('listening', r));
  const origin = 'http://127.0.0.1:' + server.address().port;
  const post = (name, body, cookie = '') =>
    fetch(origin + '/api/' + name, {
      method: 'POST',
      headers: { origin, 'content-type': 'application/json', 'X-BGTS': '1', cookie },
      body: JSON.stringify(body),
    });
  assert.equal((await fetch(origin + '/api/live')).status, 401);
  assert.equal((await post('code', { email: 'test@example.com' })).status, 400);
  const r = await (await post('code', { email: 'Test@BGTS.COM.TR' })).json();
  const body = { challenge: r.challenge, code: r.demo };
  assert.equal((await post('verify', { ...body, code: 'no' })).status, 401);
  const v = await post('verify', body);
  assert.equal(v.status, 200);
  assert.equal((await post('verify', body)).status, 401);
  const cookie = v.headers.get('set-cookie').split(';')[0];
  assert.equal((await post('action', { type: 'clear', round: 0 }, cookie)).status, 403);
  assert.equal((await post('action', { type: 'join', round: 0, name: 'Ada' }, cookie)).status, 200);
  await post('logout', {}, cookie);
  assert.equal((await post('action', { type: 'leave', round: 0 }, cookie)).status, 401);
  const second = await (await post('code', { email: 'ada@bgts.com' })).json();
  for (let i = 0; i < 5; i++) await post('verify', { challenge: second.challenge, code: 'x' });
  assert.equal(
    (await post('verify', { challenge: second.challenge, code: second.demo })).status,
    401,
  );
});
