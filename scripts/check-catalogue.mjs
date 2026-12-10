import assert from 'node:assert/strict';
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { chromium } from 'playwright';
import { completeDisplayedPrompt } from './complete-displayed-prompt.mjs';

const origin = process.env.APP_URL ?? 'http://127.0.0.1:3000';
const executablePath = process.env.CHROMIUM_EXECUTABLE ?? (existsSync('/usr/bin/chromium') ? '/usr/bin/chromium' : undefined);
const browser = await chromium.launch({ executablePath, args: ['--no-sandbox'] });
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
const errors = [];
page.on('pageerror', error => errors.push(error.message));
const seen = [];

try {
  const start = new Date('2030-01-01T00:00:00Z');
  await page.clock.install({ time: start });
  await page.clock.pauseAt(new Date(start.getTime() + 1000));
  await page.goto(origin);
  await page.getByRole('button', { name: 'Start Round', exact: true }).click();
  mkdirSync('test-results/catalogue', { recursive: true });
  for (let index = 0; index < 34; index += 1) {
    const id = await page.locator('[data-prompt-id]').getAttribute('data-prompt-id');
    assert.equal(seen.includes(id), false, 'Every catalogue entry occurs once before the bag refills.');
    seen.push(id);
    if (id === 'accounting-format') {
      assert.equal(await page.getByRole('listbox', { name: 'Accounting currency' }).count(), 0);
      for (const code of ['AltLeft', 'KeyH', 'KeyA', 'KeyN']) await page.keyboard.press(code);
      await page.locator('[data-phase="playing"]').waitFor();
      const currency = page.getByRole('listbox', { name: 'Accounting currency' });
      await currency.waitFor();
      assert.match(await currency.getByRole('option', { selected: true }).textContent(), /United States/);
      assert.equal(await page.locator('.changed-cell').count(), 0, 'Opening the menu must not apply Accounting yet.');
      await page.screenshot({ path: 'test-results/catalogue/accounting-menu.png', fullPage: true });
      await page.keyboard.press('Enter');
      await page.locator('[data-phase="success"]').waitFor();
      assert.equal(await page.locator('tbody td > span').first().textContent(), '$ 9,999.00');
      assert.equal(await currency.count(), 0);
    } else {
      await completeDisplayedPrompt(page);
    }
    assert.match(await page.locator('.round-ticker').textContent(), /APPLIED/);
    const sheet = page.locator('.sheet-panel');
    if (id === 'fill-right') assert.equal(await sheet.locator('tbody tr').last().locator('td').count(), 3);
    if (id === 'trace-precedents') assert.equal(await sheet.locator('.sheet-traces > path').count(), 2);
    if (id === 'trace-dependents') assert.equal(await sheet.locator('.sheet-traces > path').count(), 1);
    if (id === 'toggle-autofilter') assert.ok(await sheet.locator('.sheet-filter').count() >= 2);
    if (id === 'group-details') assert.equal(await sheet.getByLabel('Detail rows grouped').count(), 1);
    if (id === 'ungroup-details') assert.equal(await sheet.getByLabel('Detail rows grouped').count(), 0);
    if (id === 'reference-cycle') {
      const variant = await page.locator('[data-prompt-id]').getAttribute('data-variant-id');
      const expectedReference = variant === 'fixed-row' ? '=B$2*10%' : variant === 'fixed-column' ? '=$B2*10%' : '=B2*10%';
      assert.equal(await page.locator('.formula-bar strong').textContent(), expectedReference);
    }
    for (const width of [1440, 960, 390]) {
      await page.setViewportSize({ width, height: 900 });
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true, `${id} fits ${width}px without horizontal scrolling.`);
      if (width >= 960) {
        const keys = await page.locator('.key-hints').boundingBox();
        const bounds = await sheet.boundingBox();
        assert.ok(keys.y + keys.height <= 900 && bounds.y + bounds.height <= 900, `${id}: sheet and keys remain visible at ${width}px.`);
      }
    }
    await page.setViewportSize({ width: 1440, height: 900 });
    if (['accounting-format', 'fill-right', 'trace-precedents'].includes(id)) await page.screenshot({ path: `test-results/catalogue/${id}.png`, fullPage: true });
    await page.clock.runFor(1150);
  }
  assert.match(await page.locator('.round-ticker').textContent(), /0 ERRORS \/ 0 TIMEOUTS/);
  assert.deepEqual(errors, []);
  writeFileSync('test-results/catalogue/observed.json', JSON.stringify({ entries: seen, browserErrors: errors }, null, 2));
  console.log('Catalogue browser check passed: all 34 entries, Accounting confirmation, authored sheet cues and responsive layout.');
} finally {
  await browser.close();
}
