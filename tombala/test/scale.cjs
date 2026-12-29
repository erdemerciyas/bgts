// One local server, synthetic employee sessions, no external requests or mail.
const { create } = require('../server');
const { open } = require('../store');
const { apply, initial } = require('../game');
const { createHmac, createHash, randomBytes } = require('node:crypto');
const { mkdtempSync } = require('node:fs');
const path = require('node:path');
const http = require('node:http');
const assert = require('node:assert/strict');
const N = 500;
async function run() {
  const DB_PATH = path.join(
    mkdtempSync(path.join(require('node:os').tmpdir(), 'bgts-scale-')),
    'test.sqlite',
  );
  const db = open(DB_PATH),
    g = initial();
  const participants = Array.from({ length: N }, (_, i) => {
    const email = 'tester' + i + '@bgts.com';
    const id = createHmac('sha256', db.secret).update(email).digest('hex').slice(0, 32);
    const token = randomBytes(32).toString('hex');
    db.login(createHash('sha256').update(token).digest('hex'), email, Date.now() + 300000);
    apply(g, { id }, { round: 0, type: 'join', name: 'Test ' + i });
    return { id, cookie: 'bgts=' + token };
  });
  apply(g, { mod: true }, { type: 'deal', round: 0, interval: 0 });
  g.phase = 'play';
  db.save(g, initial(), false, Date.now());
  db.close();
  const s = create({ DB_PATH, ADMIN_EMAILS: 'tester0@bgts.com' }),
    server = s.app.listen(0, '127.0.0.1');
  await new Promise((r) => server.once('listening', r));
  const origin = 'http://127.0.0.1:' + server.address().port;
  let next = 0,
    marks = 0,
    number;
  const start = Date.now();
  function subscribe({ cookie }) {
    return new Promise((resolve, reject) => {
      const req = http.get(origin + '/api/live', { headers: { cookie } }, (res) => {
        if (res.statusCode !== 200) return reject(Error('SSE ' + res.statusCode));
        res.setEncoding('utf8');
        let buf = '';
        res.on('data', (chunk) => {
          buf += chunk;
          while (buf.includes('\n\n')) {
            const idx = buf.indexOf('\n\n'),
              str = buf.slice(0, idx);
            buf = buf.slice(idx + 2);
            if (!str.includes('data: ')) continue;
            const x = JSON.parse(str.split('data: ')[1]);
            if (x.game?.drawn.length) {
              next++;
              number = x.game.drawn[0];
            } else if (x.game) resolve();
            else if (x.player?.marks.length) marks++;
          }
        });
      });
      req.on('error', reject);
    });
  }
  async function until(f) {
    const start = Date.now();
    while (!f()) {
      if (Date.now() - start > 20000) throw Error('Süre aşıldı ' + [next, marks]);
      await new Promise((r) => setTimeout(r, 10));
    }
  }
  async function post(p, data) {
    const r = await fetch(origin + '/api/action', {
      method: 'POST',
      headers: { origin, cookie: p.cookie, 'content-type': 'application/json', 'x-bgts': '1' },
      body: JSON.stringify({ round: 1, ...data }),
    });
    assert.equal(r.status, 200);
    await r.text();
  }
  try {
    for (let i = 0; i < N; i += 25) await Promise.all(participants.slice(i, i + 25).map(subscribe));
    console.log('SSE ready', N, Date.now() - start, 'ms');
    const drawAt = Date.now();
    await post(participants[0], { type: 'draw', count: 0 });
    await until(() => next === N);
    console.log('draw fanout', next, Date.now() - drawAt, 'ms');
    const hit = participants.filter((p) => g.players[p.id].card.includes(number));
    const tapped = Date.now();
    await Promise.all(hit.map((p) => post(p, { type: 'mark', n: number })));
    await until(() => marks === hit.length * N);
    console.log('marks', hit.length, 'received', marks, Date.now() - tapped, 'ms');
  } finally {
    s.close();
    server.close();
    server.closeAllConnections();
  }
}
run().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
