import assert from 'node:assert/strict';
import { completeOrderedPrompt } from './complete-ordered-prompt.mjs';
import { existsSync, mkdirSync } from 'node:fs';
import { chromium } from 'playwright';

const origin = (process.env.APP_URL ?? 'http://127.0.0.1:3000').replace(/\/$/, '');
const executablePath = process.env.CHROMIUM_EXECUTABLE
  ?? (existsSync('/usr/bin/chromium') ? '/usr/bin/chromium' : undefined);
const browser = await chromium.launch({ executablePath, args: ['--no-sandbox'] });
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
const errors = [];
page.on('pageerror', error => errors.push(error.message));
const start = new Date('2030-01-01T00:00:00Z');

async function completePrompt() {
  if (await completeOrderedPrompt(page)) return;
  const codes = await page.locator('[data-code]').evaluateAll(keys => keys.map(key => key.dataset.code));
  const physical = codes.map(code => code === 'Control' ? 'ControlLeft' : code === 'Shift' ? 'ShiftRight' : code);
  for (const code of physical) await page.keyboard.down(code);
  await page.locator('[data-phase="success"]').waitFor();
  for (const code of physical) await page.keyboard.up(code);
  await page.clock.runFor(1);
}

try {
  await page.clock.install({ time: start });
  await page.clock.pauseAt(new Date(start.getTime() + 1_000));
  await page.goto(origin);
  await page.locator('.arena').waitFor();
  await page.getByRole('button', { name: 'Start Round', exact: true }).click();
  const expectedMilestones = new Map([[5, 'HOT STREAK!'], [10, 'MODEL MAYHEM!'], [20, 'KEYBOARD OVERDRIVE!']]);
  for (let completion = 1; completion <= 21; completion += 1) {
    await completePrompt();
    const callout = page.locator('.screen-celebration');
    const displayedCallout = await callout.count() ? await callout.textContent() : null;
    assert.equal(displayedCallout, expectedMilestones.get(completion) ?? null);
    if (completion === 5) {
      await page.getByRole('button', { name: 'Pause', exact: true }).click();
      await page.getByRole('button', { name: 'Resume', exact: true }).click();
      await page.clock.runFor(3_050);
      assert.equal(await page.locator('.screen-celebration').count(), 0, 'Resume must not replay a milestone callout.');
    }
    await page.clock.runFor(1_150);
  }
  await page.keyboard.press('KeyX');
  await completePrompt();
  assert.equal(await page.locator('.screen-celebration').count(), 0, 'A recovered prompt is not a streak milestone.');
  await page.clock.runFor(1_150);

  mkdirSync('test-results/layouts', { recursive: true });
  for (const width of [1440, 960, 390]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto(origin);
    assert.equal(await page.getByRole('region', { name: 'Compare play layouts' }).count(), 0);
    await page.getByRole('button', { name: 'Start Round', exact: true }).click();
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true, `Play area must fit ${width}px without horizontal scrolling.`);
    await page.getByRole('region', { name: 'Excel ribbon illustration', exact: true }).waitFor();
    const keys = await page.locator('.key-hints').boundingBox();
    const sheet = await page.getByRole('region', { name: 'Spreadsheet illustration' }).boundingBox();
    assert.ok(keys && sheet);
    if (width >= 960) {
      assert.ok(keys.y + keys.height <= 900 && sheet.y + sheet.height <= 900, `Sheet and keys should be visible together at ${width}px.`);
      assert.ok(sheet.x + sheet.width <= keys.x, 'Sheet stays left of the adjacent key hints.');
      await page.screenshot({ path: `test-results/layouts/split-${width}.png`, fullPage: true });
    }
    const promptBefore = await page.locator('[data-prompt-id]').getAttribute('data-prompt-id');
    await page.getByRole('button', { name: 'Pause', exact: true }).click();
    await page.locator('[data-phase="paused"]').waitFor();
    assert.equal(await page.locator('[data-prompt-id]').getAttribute('data-prompt-id'), promptBefore);
    assert.equal(await page.evaluate(() => {
      const sheet = document.querySelector('.sheet-panel');
      const bounds = sheet.getBoundingClientRect();
      return document.elementFromPoint(bounds.x + bounds.width / 2, bounds.y + bounds.height / 2)?.closest('.sheet-panel') === sheet;
    }), true, `The workbook must remain unobscured when paused at ${width}px.`);
  }
  assert.deepEqual(errors, []);
  console.log('Layout checks passed: single split deck, visible ribbon/sheet/keys, unobscured pause and milestone-only callouts.');
} finally {
  await browser.close();
}
