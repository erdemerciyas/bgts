const { chromium } = require('playwright');
const assert = require('node:assert/strict');
async function run() {
  const url = process.argv[2] || 'http://127.0.0.1:3107/tombala';
  const browser = await chromium.launch({
    channel: process.env.BROWSER || 'chrome',
    args: ['--disable-webgl'],
  });
  try {
    const p = await browser.newPage({ viewport: { width: 390, height: 844 } });
    p.setDefaultTimeout(14000);
    const errors = [];
    p.on('pageerror', (e) => errors.push(e.message));
    p.on('request', (r) => {
      if (r.url().includes('/tombala/api/')) errors.push(r.url());
    });
    p.on('response', (r) => {
      if (r.url().includes('/tombala/') && r.status() >= 400)
        errors.push(r.status() + ' ' + r.url());
    });
    const result = await p.goto(url);
    assert.equal(result.status(), 200);
    const button = (name) => p.getByRole('button', { name, exact: true });
    await button('Deneme masasına katıl').click();
    await p.getByText('4 kişi masada').waitFor();
    assert(!(await p.isVisible('#invite')));
    assert(!(await p.isVisible('#history')));
    await p.selectOption('#speed', '0');
    await button('Kartları dağıt').click();
    await p.waitForSelector('#myCard button');
    assert.equal(await p.locator('#myCard button').count(), 15);
    await button('Başlat').click();
    const audio = p.waitForResponse((r) => r.url().includes('/tombala/ses/') && r.ok());
    await button('Numara çek').click();
    await p.getByText('1 / 90', { exact: true }).waitFor();
    await audio;
    assert.deepEqual(errors, []);
    console.log('Önizleme doğrulandı', p.url());
  } finally {
    await browser.close();
  }
}
run().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
