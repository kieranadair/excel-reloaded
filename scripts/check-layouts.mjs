import assert from 'node:assert/strict';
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
  if (await page.locator('[data-input-kind]').getAttribute('data-input-kind') === 'ordered') {
    const remaining = await page.locator('kbd[data-code]:not(.key-accepted)').evaluateAll(keys => keys.map(key => key.dataset.code));
    for (const code of remaining) await page.keyboard.press(code === 'Alt' ? 'AltLeft' : code);
    await page.locator('[data-phase="success"]').waitFor();
    await page.clock.runFor(1);
    return;
  }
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
  await page.locator('.arena[data-layout="split"]').waitFor();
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

  const promptBefore = await page.locator('[data-prompt-id]').getAttribute('data-prompt-id');
  await page.locator('[data-layout-choice="focus"]').click();
  await page.locator('[data-phase="paused"]').waitFor();
  assert.equal(await page.locator('[data-prompt-id]').getAttribute('data-prompt-id'), promptBefore, 'Changing layouts preserves the current prompt.');

  mkdirSync('test-results/layouts', { recursive: true });
  for (const layout of ['focus', 'split', 'dock']) {
    for (const width of [1440, 960, 390]) {
      await page.setViewportSize({ width, height: 900 });
      await page.goto(`${origin}/?layout=${layout}`);
      await page.locator(`.arena[data-layout="${layout}"]`).waitFor();
      await page.getByRole('button', { name: 'Start Round', exact: true }).click();
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true, `${layout} must fit ${width}px without horizontal scrolling.`);
      const ribbon = page.getByRole('region', { name: 'Excel ribbon illustration', exact: true });
      await ribbon.waitFor();
      const keys = await page.locator('.key-hints').boundingBox();
      const sheet = await page.getByRole('region', { name: 'Spreadsheet illustration' }).boundingBox();
      assert.ok(keys && sheet);
      if (width >= 960) {
        assert.ok(keys.y + keys.height <= 900 && sheet.y + sheet.height <= 900, `${layout}: sheet and keys should be visible together at ${width}px.`);
      }
      if (width === 1440 || width === 960) {
        await page.screenshot({ path: `test-results/layouts/${layout}-${width}.png`, fullPage: true });
      }
      await page.locator(`[data-layout-choice="${layout === 'focus' ? 'split' : 'focus'}"]`).click();
      await page.locator('[data-phase="paused"]').waitFor();
      assert.equal(await page.evaluate(() => {
        const sheet = document.querySelector('.sheet-panel');
        const bounds = sheet.getBoundingClientRect();
        return document.elementFromPoint(bounds.x + bounds.width / 2, bounds.y + bounds.height / 2)?.closest('.sheet-panel') === sheet;
      }), true, `The workbook must remain unobscured when switching layouts at ${width}px.`);
    }
  }
  assert.deepEqual(errors, []);
  console.log('Layout checks passed: three playable layouts, shared prompt on switch, visible ribbon/sheet/keys and milestone-only callouts.');
} finally {
  await browser.close();
}
