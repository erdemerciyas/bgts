const { chromium } = require('playwright');
const s = require('../server').create({ DB_PATH: ':memory:' });
const server = s.app.listen(0, '127.0.0.1');
(async () => {
  const b = await chromium.launch({ channel: 'chrome', args: ['--enable-unsafe-swiftshader'] });
  try {
    const p = await b.newPage({ viewport: { width: 1360, height: 800 } });
    p.on('pageerror', console.log);
    p.on('console', (m) => console.log(m.type(), m.text().slice(0, 200)));
    await p.addInitScript(() => {
      const f = HTMLCanvasElement.prototype.getContext;
      HTMLCanvasElement.prototype.getContext = function (n, o) {
        return f.call(this, n, n === 'webgl2' ? { ...o, preserveDrawingBuffer: true } : o);
      };
    });
    await p.goto('http://127.0.0.1:' + server.address().port + '/');
    await p.waitForTimeout(1900);
    await p.screenshot({ path: require('node:os').tmpdir() + '/bgts-screen.png' });
    const data = await p.locator('canvas').evaluate((el) => el.toDataURL());
    if (process.argv.includes('--update'))
      require('fs').writeFileSync('public/machine.png', Buffer.from(data.split(',')[1], 'base64'));
    console.log(await p.locator('canvas').count());
    await p.click('#scene');
    await p.waitForTimeout(400);
    await p.setViewportSize({ width: 390, height: 844 });
    await p.waitForTimeout(500);
    await p.screenshot({ path: require('node:os').tmpdir() + '/bgts-mobile.png', fullPage: true });
    await p.getByText('Moderatör olarak dene').click();
    await p.waitForSelector('#demo');
    await p.fill('#code', (await p.textContent('#demo')).match(/[0-9]{6}/)[0]);
    await p.click('#submit');
    await p.waitForSelector('#machineDock canvas');
    await p.getByText('Deneme oyuncusu ekle').click();
    await p.getByText('1 kişi masada').waitFor();
    await p.getByRole('combobox').selectOption({ label: 'Elle çek' });
    await p.getByText('Kartları dağıt', { exact: true }).click();
    await p.getByText('Başlat', { exact: true }).click();
    await p.getByText('Numara çek', { exact: true }).click();
    await p.getByText('1 / 90', { exact: true }).waitFor();
    await p.waitForTimeout(1500);
    await p.screenshot({
      path: require('node:os').tmpdir() + '/bgts-host-play.png',
      fullPage: true,
    });
    await p.setViewportSize({ width: 1360, height: 800 });
    await p.click('#stageSize');
    await p.emulateMedia({ reducedMotion: 'reduce' });
    await p.waitForTimeout(600);
    await p.locator('canvas').screenshot({ path: require('node:os').tmpdir() + '/bgts-host.png' });
    if (process.argv.includes('--update')) {
      const shot = await p.locator('canvas').evaluate((el) => el.toDataURL());
      require('fs').writeFileSync(
        'public/machine-hold.png',
        Buffer.from(shot.split(',')[1], 'base64'),
      );
    }
    await p.screenshot({ path: require('node:os').tmpdir() + '/bgts-stage.png', fullPage: true });
    const current = await p.locator('#current').textContent();
    await p.reload();
    await p.waitForSelector('#machineDock canvas');
    await p.getByText('1 / 90', { exact: true }).waitFor();
    require('node:assert/strict').equal(await p.locator('#current').textContent(), current);
    console.log('Sunucu ve çekiliş kontrolü geçti', current);
  } finally {
    await b.close();
    s.close();
    server.close();
  }
})();
