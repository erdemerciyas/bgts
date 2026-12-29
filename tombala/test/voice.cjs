const assert = require('node:assert/strict');
const { chromium } = require('playwright');
const { create } = require('../server');
async function run() {
  const { initial, apply } = require('../game');
  const { open } = require('../store');
  const { mkdtempSync } = require('node:fs');
  const { join } = require('node:path');
  const { createHmac } = require('node:crypto');
  // Test masasında her satırın yalnızca bir işareti eksik.
  const DB_PATH = join(
    mkdtempSync(join(require('node:os').tmpdir(), 'bgts-voice-')),
    'test.sqlite',
  );
  const db = open(DB_PATH),
    g = initial();
  const id = createHmac('sha256', db.secret)
    .update('moderator@bgts.com')
    .digest('hex')
    .slice(0, 32);
  apply(g, { id }, { type: 'join', name: 'Duru Öz', round: 0 });
  apply(g, { mod: true }, { type: 'deal', round: 0, interval: 0 });
  g.phase = 'play';
  const player = g.players[id],
    nums = player.card.filter(Boolean);
  g.drawn = [
    ...nums,
    ...Array.from({ length: 90 }, (_, i) => i + 1).filter((n) => !nums.includes(n)),
  ].slice(0, 66);
  player.marks = nums.filter((n, i) => i % 5 !== 4);
  db.save(g, initial(), false, Date.now());
  db.close();
  const s = create({ DB_PATH, DEV_BASE_PATH: '/tombala' });
  const server = s.app.listen(0, '127.0.0.1');
  let browser;
  try {
    browser = await chromium.launch({
      channel: process.env.BROWSER || 'chrome',
      args: ['--enable-unsafe-swiftshader'],
    });
    const p = await browser.newPage({ viewport: { width: 1240, height: 940 } });
    const errors = [];
    p.on('pageerror', (e) => {
      errors.push(e.message);
      console.error(e.message);
    });
    await p.addInitScript(() => {
      window.calls = [];
      const play = AudioBufferSourceNode.prototype.start;
      AudioBufferSourceNode.prototype.start = function (...args) {
        const caption = document.getElementById('line');
        const log = (k) =>
          window.calls.push({
            k,
            text: caption.textContent,
            recorded: true,
            ms: Math.round(performance.now()),
          });
        queueMicrotask(() => log('start'));
        const done = this.onended;
        this.onended = (e) => {
          log('end');
          done.call(this, e);
        };
        return play.apply(this, args);
      };
      const synth = window.speechSynthesis;
      const say = synth.speak.bind(synth);
      synth.speak = (u) => {
        for (const k of ['start', 'end', 'error']) {
          const callback = u['on' + k];
          u['on' + k] = (e) => {
            window.calls.push({
              k,
              text: u.text,
              voice: u.voice?.name,
              error: e.error,
              ms: Math.round(performance.now()),
            });
            callback?.call(u, e);
          };
        }
        say(u);
      };
    });
    const tracks = [];
    p.on('response', (r) => {
      if (r.url().includes('/tombala/ses/')) tracks.push(r.url().split('/').pop());
    });
    await p.goto('http://127.0.0.1:' + server.address().port + '/tombala');
    const btn = (name) => p.getByRole('button', { name, exact: true });
    await btn('Moderatör olarak dene').click();
    await p.waitForSelector('#demo');
    await p.fill('#code', (await p.textContent('#demo')).match(/[0-9]{6}/)[0]);
    await p.click('#submit');
    await p.waitForSelector('#adminTools');
    await btn('Numara çek').waitFor({ timeout: 9000 });
    assert.equal(await p.getAttribute('#sound', 'aria-pressed'), 'true');
    const waitEnd = async (i) => {
      await p.waitForFunction(
        (i) => window.calls.filter((e) => e.k === 'end' || e.k === 'error').length >= i,
        i,
        { timeout: 9500 },
      );
      console.log(await p.evaluate(() => window.calls.at(-1)));
    };
    for (let i = 1; i <= 3; i++) {
      await btn('Numara çek').click();
      await p.getByText(66 + i + ' / 90', { exact: true }).waitFor();
      await waitEnd(i);
    }
    await waitEnd(4);
    for (let i = 0; i < 3; i++) {
      await p.locator('#myCard .wait').first().press('Enter');
      await p.waitForFunction((k) => document.querySelectorAll('.award.won').length === k, i + 1);
    }
    for (let i = 5; i <= 13; i++) await waitEnd(i);
    const calls = await p.evaluate(() => window.calls);
    const starts = calls.filter((x) => x.k === 'start');
    assert.equal(starts.length, 13);
    assert.deepEqual(
      starts.filter((x) => !x.recorded).map((x) => x.text),
      Array(3).fill('Duru Öz!'),
    );
    for (const [i, name] of ['Birinci çinko', 'İkinci çinko', 'Tombala'].entries()) {
      const first = starts[4 + i * 3];
      assert(first.recorded && first.text.includes(name) && first.text.includes('Duru Öz'));
    }
    assert.equal(tracks.filter((n) => /^\d+\.mp3$/.test(n)).length, 3);
    assert.equal(tracks.filter((n) => n.startsWith('yorum-')).length, 1);
    for (const key of ['cinko-1', 'cinko-2', 'tombala', 'tebrikler', 'alkis', 'harika'])
      assert(tracks.includes(key + '.mp3'));
    assert.deepEqual(
      calls.map((x) => x.k),
      Array(13).fill(['start', 'end']).flat(),
    );
    assert(calls.every((c) => c.k !== 'error'));
    await p.click('#sound');
    assert.equal(await p.getAttribute('#sound', 'aria-pressed'), 'false');
    await p.reload();
    await p.waitForSelector('#adminTools');
    assert.equal(await p.getAttribute('#sound', 'aria-pressed'), 'false');
    assert.deepEqual(errors, []);
    console.log('Ses testi geçti.');
  } finally {
    await browser?.close();
    s.close();
    server.close();
    server.closeAllConnections();
  }
}
run().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
