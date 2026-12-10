import assert from 'node:assert/strict';
import { existsSync, mkdirSync } from 'node:fs';
import { chromium } from 'playwright';

const appUrl = process.env.APP_URL ?? 'http://127.0.0.1:3000';
const executablePath = process.env.CHROMIUM_EXECUTABLE
  ?? (existsSync('/usr/bin/chromium') ? '/usr/bin/chromium' : undefined);
const browser = await chromium.launch({ executablePath, args: ['--no-sandbox'] });
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
const errors = [];
page.on('pageerror', error => errors.push(error.message));

try {
  const start = new Date('2030-01-01T00:00:00Z');
  await page.clock.install({ time: start });
  await page.clock.pauseAt(new Date(start.getTime() + 1000));
  await page.goto(appUrl);
  await page.getByRole('button', { name: 'Start Round', exact: true }).click();
  for (let index = 0; index < 5; index += 1) {
    if (await page.locator('[data-prompt-id]').getAttribute('data-prompt-id') === 'autofit-column') break;
    const seconds = Number(await page.getByRole('progressbar', { name: 'Prompt time remaining' }).getAttribute('aria-valuemax'));
    await page.clock.runFor(seconds * 1000);
  }
  await page.locator('[data-prompt-id="autofit-column"]').waitFor();
  const column = page.locator('.sheet-panel tbody td').first();
  const before = await column.boundingBox();
  assert.equal(await page.locator('kbd[aria-current="step"]').textContent(), 'Alt');
  await page.keyboard.down('AltLeft');
  await page.keyboard.press('KeyH');
  await page.keyboard.up('AltLeft');
  assert.equal(await page.locator('.key-accepted').count(), 2);
  await page.keyboard.press('KeyX');
  assert.equal(await page.locator('.key-accepted').count(), 2);
  await page.keyboard.down('KeyO');
  await page.keyboard.down('KeyO');
  await page.keyboard.up('KeyO');
  assert.equal(await page.locator('kbd[aria-current="step"]').textContent(), 'I');
  assert.match(await page.locator('.ribbon-keytips').textContent(), /AutoFit Column Width/);
  await page.getByRole('button', { name: 'Pause', exact: true }).click();
  await page.clock.runFor(20_000);
  await page.getByRole('button', { name: 'Resume', exact: true }).click();
  await page.clock.runFor(3050);
  assert.equal(await page.locator('.key-accepted').count(), 3);
  await page.keyboard.press('KeyI');
  await page.locator('[data-phase="success"]').waitFor();
  assert.equal(await page.locator('table').getAttribute('data-column-fitted'), 'true');
  assert.ok((await column.boundingBox()).width > before.width * 1.5);
  assert.notEqual(await column.locator('span').first().textContent(), '########');
  assert.equal(await page.locator('.screen-celebration').count(), 0);
  mkdirSync('test-results', { recursive: true });
  await page.screenshot({ path: 'test-results/ribbon-success.png', fullPage: true });
  for (const width of [1440, 960, 390]) {
    await page.setViewportSize({ width, height: 900 });
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true);
  }
  assert.deepEqual(errors, []);
  console.log('Ribbon browser check passed: held Alt, ordered highlights, recovery, repeats, pause, illustrated width change and responsive layout.');
} finally {
  await browser.close();
}
