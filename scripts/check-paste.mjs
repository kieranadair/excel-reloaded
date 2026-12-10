import assert from 'node:assert/strict';
import { existsSync, mkdirSync } from 'node:fs';
import { chromium } from 'playwright';
import { advanceToPrompt } from './complete-displayed-prompt.mjs';

const origin = process.env.APP_URL ?? 'http://127.0.0.1:3000';
const executablePath = process.env.CHROMIUM_EXECUTABLE ?? (existsSync('/usr/bin/chromium') ? '/usr/bin/chromium' : undefined);
const browser = await chromium.launch({ executablePath, args: ['--no-sandbox'] });
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
const errors = [];
page.on('pageerror', error => errors.push(error.message));

try {
  const start = new Date('2030-01-01T00:00:00Z');
  await page.clock.install({ time: start });
  await page.clock.pauseAt(new Date(start.getTime() + 1000));
  mkdirSync('test-results', { recursive: true });
  for (const [id, code, label] of [['paste-values', 'KeyV', 'Values'], ['paste-formulas', 'KeyF', 'Formulas'], ['paste-formats', 'KeyT', 'Formats']]) {
    await page.goto(origin);
    await page.getByRole('button', { name: 'Start Round', exact: true }).click();
    await advanceToPrompt(page, id);
    const dialog = page.getByRole('dialog', { name: 'Paste Special' });
    const destination = page.locator('tbody td').last();
    const before = await destination.textContent();
    await page.keyboard.press('AltLeft');
    await page.keyboard.press('KeyE');
    assert.equal(await dialog.count(), 0, 'The popup opens only when the access path reaches S.');
    await page.keyboard.press('KeyS');
    await dialog.waitFor();
    assert.equal(await dialog.getByRole('radio', { name: 'All', exact: true }).getAttribute('aria-checked'), 'true');
    if (id === 'paste-values') {
      await page.keyboard.press('KeyX');
      assert.equal(await page.locator('kbd.key-accepted').count(), 3, 'Wrong input retains the completed menu path.');
      await dialog.waitFor();
    }
    await page.keyboard.press(code);
    assert.equal(await dialog.getByRole('radio', { name: label, exact: true }).getAttribute('aria-checked'), 'true');
    assert.equal(await destination.textContent(), before, 'Choosing the attribute must not apply the paste before Enter.');
    await page.locator('[data-phase="playing"]').waitFor();
    for (const width of [1440, 960, 390]) {
      await page.setViewportSize({ width, height: 900 });
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true);
      const popup = await dialog.boundingBox();
      assert.ok(popup.x >= 0 && popup.x + popup.width <= width);
      if (width >= 960) {
        const keys = await page.locator('.key-hints').boundingBox();
        assert.ok(popup.y + popup.height <= 900 && keys.y + keys.height <= 900);
      }
    }
    await page.setViewportSize({ width: 1440, height: 900 });
    if (id === 'paste-values') await page.screenshot({ path: 'test-results/paste-special-popup.png', fullPage: true });
    await page.keyboard.press('Enter');
    await page.locator('[data-phase="success"]').waitFor();
    assert.equal(await dialog.count(), 0);
    assert.equal(await page.locator('.changed-cell').count(), 1);
    assert.equal(await page.locator('kbd.key-accepted').count(), 5);
  }
  assert.deepEqual(errors, []);
  console.log('Paste browser checks passed: legacy access path, visible popup, option selection, recovery, Enter-only application and responsive layout.');
} finally {
  await browser.close();
}
