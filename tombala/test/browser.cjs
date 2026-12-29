const { chromium } = require('playwright');
const { create } = require('../server');
const assert = require('node:assert/strict');
const path = require('node:path'),
  os = require('node:os');
async function run() {
  const s = create({ DEV_BASE_PATH: '/tombala', DB_PATH: ':memory:' });
  const server = s.app.listen(0, '127.0.0.1');
  let browser;
  try {
    browser = await chromium.launch({
      channel: process.env.BROWSER || 'chrome',
      args: ['--disable-webgl'],
    });
    const url = 'http://127.0.0.1:' + server.address().port + '/tombala';
    const errors = [];
    const page = async (email, width) => {
      const ctx = await browser.newContext({
        viewport: { width, height: 860 },
        reducedMotion: 'reduce',
      });
      const p = await ctx.newPage();
      p.setDefaultTimeout(6500);
      p.on('pageerror', (e) => {
        console.log('error', e.message);
        errors.push(e.message);
      });
      p.on('request', (r) => {
        const u = new URL(r.url());
        if (
          u.protocol === 'http:' &&
          u.pathname !== '/tombala' &&
          !u.pathname.startsWith('/tombala/')
        )
          errors.push(u.pathname);
      });
      await p.goto(url + (width === 390 ? '/' : ''));
      assert.equal(await p.locator('base').getAttribute('href'), '/tombala/');
      await p.fill('#email', email);
      await p.click('#submit');
      await p.waitForSelector('#demo');
      await p.fill('#code', (await p.textContent('#demo')).match(/[0-9]{6}/)[0]);
      await p.click('#submit');
      await p.waitForSelector('#join');
      return p;
    };
    const by = (p, n) => p.getByRole('button', { name: n, exact: true });
    const snap = async (p, n) => {
      await p.evaluate(() => document.fonts.ready);
      await p.screenshot({ path: path.join(os.tmpdir(), 'bgts-' + n + '.png'), fullPage: true });
    };
    const [m, a, b] = await Promise.all([
      page('moderator@bgts.com', 1320),
      page('deniz.yildiz@bgts.com.tr', 390),
      page('arda@bgts.com', 1330),
    ]);
    assert.equal(await a.isVisible('#panel'), false);
    await a.click('#join button');
    await b.click('#join button');
    await m.getByText('2 kişi masada', { exact: true }).waitFor();
    await m.fill('#prize0', 'Kahve kupası');
    await m.selectOption('#speed', '3');
    await by(m, 'Kartları dağıt').click();
    await a.waitForSelector('#myCard button');
    const cards = async (p) => p.locator('#myCard button').allTextContents();
    const before = await cards(a);
    assert.equal(before.length, 15);
    assert.notDeepEqual(before, await cards(b));
    await by(m, 'Başlat').click();
    await a.getByText('1 / 90', { exact: true }).waitFor({ timeout: 11000 });
    await a.waitForSelector('.fallback.hold .heldNumber');
    assert.equal(await a.textContent('.heldNumber'), await a.textContent('#current'));
    const context = m.context();
    await m.close();
    await b.getByText('2 / 90', { exact: true }).waitFor();
    console.log('automatic draw after moderator closed');
    const mod = await context.newPage();
    await mod.goto(url);
    await by(mod, 'Duraklat').click();
    await b.getByText('Oyun duraklatıldı.').waitFor();
    await mod.selectOption('#speed', '0');
    await by(mod, 'Devam et').click();
    await by(mod, 'Numara çek').waitFor();
    const count = async () => Number((await a.textContent('#count')).split(' ')[0]);
    let marked = 0,
      n = await count();
    while (n <= 90) {
      const cells = a.locator('#myCard button.wait');
      if (await cells.count()) {
        const v = await cells.first().textContent();
        await cells.first().evaluate((e) => e.click());
        marked++;
        await a.waitForFunction(
          (m) => document.querySelectorAll('#myCard .on').length === m,
          marked,
        );
        if (marked === 1) {
          await a.reload();
          await a.waitForSelector('#myCard .on');
          assert.deepEqual(await cards(a), before);
          assert.equal(await a.textContent('#myCard .on'), v);
          console.log('card and marks after reload');
        }
        if (marked === 15) break;
        if (await cells.count()) continue;
      }
      if (n === 90) break;
      if (n === 23) {
        await snap(a, 'card');
        await snap(b, 'desktop');
        await snap(mod, 'mod');
      }
      await Promise.all([
        mod.waitForResponse((r) => r.url().endsWith('/api/action')),
        by(mod, 'Numara çek').evaluate((e) => e.click()),
      ]);
      await a.waitForFunction(
        (n) => document.querySelectorAll('#board .on,#board .last').length === n,
        ++n,
      );
      if (n % 20 === 0) await mod.waitForTimeout(2650);
    }
    await b.getByText('Tur bitti', { exact: true }).waitFor();
    assert.equal(await b.locator('.award.won').count(), 3);
    assert.equal(await b.textContent('#awards'), await a.textContent('#awards'));
    console.log('complete round', n, await a.textContent('#awards'));
    await mod.click('#history');
    await by(mod, 'Raporu indir (.csv)').waitFor();
    await mod.locator('.close').click();
    await by(mod, 'Masayı boşalt').click();
    await mod.locator('#modal .primary').click();
    await b.getByText('0 kişi masada', { exact: true }).waitFor();
    assert.equal(await b.locator('#cards .person').count(), 0);
    await mod.click('#history');
    await mod.getByText('Tamamlanmış tur bulunmuyor.').waitFor();
    await b.click('#logout');
    await b.waitForSelector('#email');
    assert.deepEqual(errors, []);
    console.log('report, clearing and logout OK');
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
