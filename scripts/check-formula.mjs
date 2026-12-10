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
const formula = page.locator('.formula-bar strong');

try {
  const start = new Date('2030-01-01T00:00:00Z');
  await page.clock.install({ time: start });
  await page.clock.pauseAt(new Date(start.getTime() + 1000));
  await page.goto(appUrl);
  await page.getByRole('button', { name: 'Start Round', exact: true }).click();
  for (let index = 0; index < 5; index += 1) {
    if (await page.locator('[data-prompt-id]').getAttribute('data-prompt-id') === 'average-margin') break;
    const seconds = Number(await page.getByRole('progressbar', { name: 'Prompt time remaining' }).getAttribute('aria-valuemax'));
    await page.clock.runFor(seconds * 1000);
  }
  await page.locator('[data-prompt-id="average-margin"]').waitFor();
  assert.equal(await page.locator('kbd[data-character]').count(), 10);
  assert.equal(await page.locator('kbd[data-code="F4"]').count(), 0);
  await page.keyboard.press('Equal');
  await page.keyboard.press('KeyX');
  assert.equal(await formula.textContent(), '=');
  await page.keyboard.press('KeyA');
  await page.keyboard.down('KeyV');
  await page.keyboard.down('KeyV');
  await page.keyboard.up('KeyV');
  assert.equal(await formula.textContent(), '=AV');
  await page.keyboard.press('Shift+KeyE');
  for (const code of ['KeyR', 'KeyA', 'KeyG', 'KeyE']) await page.keyboard.press(code);
  await page.keyboard.press('Shift+Digit9');
  assert.equal(await formula.textContent(), '=AVERAGE(');
  await page.keyboard.press('ArrowUp');
  assert.equal(await formula.textContent(), '=AVERAGE(B5');
  assert.equal(await page.locator('.selected-cell').count(), 1);
  await page.getByRole('button', { name: 'Pause', exact: true }).click();
  await page.clock.runFor(10_000);
  await page.getByRole('button', { name: 'Resume', exact: true }).click();
  await page.clock.runFor(3050);
  assert.equal(await formula.textContent(), '=AVERAGE(B5');
  for (const code of ['ArrowUp', 'ShiftRight', 'ControlLeft']) await page.keyboard.down(code);
  for (const code of ['ControlLeft', 'ShiftRight', 'ArrowUp']) await page.keyboard.up(code);
  assert.equal(await formula.textContent(), '=AVERAGE(B2:B5');
  assert.equal(await page.locator('.selected-cell').count(), 4);
  mkdirSync('test-results', { recursive: true });
  await page.screenshot({ path: 'test-results/formula-range.png', fullPage: true });
  await page.keyboard.press('Shift+Digit0');
  assert.equal(await formula.textContent(), '=AVERAGE(B2:B5)');
  await page.locator('[data-phase="playing"]').waitFor();
  assert.equal(await page.locator('.changed-cell').count(), 0);
  await page.keyboard.press('Enter');
  await page.locator('[data-phase="success"]').waitFor();
  assert.equal(await page.locator('.changed-cell').count(), 1);
  assert.equal(await page.locator('.changed-cell > span').first().textContent(), '25%');
  assert.equal(await page.locator('kbd.key-accepted').count(), 13);
  assert.equal(await page.locator('.screen-celebration').count(), 0);
  await page.screenshot({ path: 'test-results/formula-success.png', fullPage: true });
  for (const layout of ['focus', 'split', 'dock']) {
    await page.locator(`[data-layout-choice="${layout}"]`).click();
    for (const width of [1440, 960, 390]) {
      await page.setViewportSize({ width, height: 900 });
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true, `${layout} formula fits ${width}px horizontally.`);
      if (width >= 960) {
        const keys = await page.locator('.key-hints').boundingBox();
        const sheet = await page.locator('.sheet-panel').boundingBox();
        assert.ok(keys.y + keys.height <= 900 && sheet.y + sheet.height <= 900, `${layout} formula keeps keys and sheet in view at ${width}px.`);
      }
    }
    await page.setViewportSize({ width: 1440, height: 900 });
  }
  assert.deepEqual(errors, []);
  console.log('Formula browser check passed: character hints, case, recovery, repeats, growing formula, keyboard range, pause, Enter result and responsive layout.');
} finally {
  await browser.close();
}
