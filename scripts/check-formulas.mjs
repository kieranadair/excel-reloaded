import assert from 'node:assert/strict';
import { existsSync, mkdirSync } from 'node:fs';
import { chromium } from 'playwright';
import { completeDisplayedPrompt } from './complete-displayed-prompt.mjs';

const origin = process.env.APP_URL ?? 'http://127.0.0.1:3000';
const executablePath = process.env.CHROMIUM_EXECUTABLE ?? (existsSync('/usr/bin/chromium') ? '/usr/bin/chromium' : undefined);
const browser = await chromium.launch({ executablePath, args: ['--no-sandbox'] });
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
const errors = [];
page.on('pageerror', error => errors.push(error.message));
const expected = new Map([
  ['average-margin', '=AVERAGE(B2:B5)'], ['min-margin', '=MIN(B2:B5)'], ['max-margin', '=MAX(B2:B5)'],
  ['countif-negative', '=COUNTIF(B2:B5,"<0")'], ['sumif-debt', '=SUMIF(B2:B4,"Debt",C2:C4)'],
  ['xlookup-rate', '=XLOOKUP(B6,$B$2:$B$5,$C$2:$C$5)'],
]);
const seen = new Set();
const physical = code => ({ Control: 'ControlLeft', Shift: 'ShiftRight', Alt: 'AltLeft' })[code] ?? code;

try {
  const start = new Date('2030-01-01T00:00:00Z');
  await page.clock.install({ time: start });
  await page.clock.pauseAt(new Date(start.getTime() + 1000));
  await page.goto(origin);
  await page.getByRole('button', { name: 'Start Round', exact: true }).click();
  mkdirSync('test-results', { recursive: true });
  for (let prompt = 0; prompt < 34; prompt += 1) {
    const id = await page.locator('[data-prompt-id]').getAttribute('data-prompt-id');
    if (!expected.has(id)) {
      await completeDisplayedPrompt(page);
      await page.clock.runFor(1150);
      continue;
    }
    seen.add(id);
    const initialScore = await page.locator('.score-total').textContent();
    const steps = await page.locator('kbd[data-code]').evaluateAll(keys => keys.map(key => ({ code: key.dataset.code, character: key.dataset.character, chord: key.dataset.chord })));
    if (['average-margin', 'min-margin', 'max-margin'].includes(id)) assert.equal(steps.some(step => step.code === 'F4'), false);
    let anchoredRanges = 0;
    let recovered = false;
    for (const step of steps) {
      if (id === 'countif-negative' && step.character === '"' && !recovered) {
        const progress = await page.locator('kbd.key-accepted').count();
        await page.keyboard.press('KeyZ');
        assert.equal(await page.locator('kbd.key-accepted').count(), progress);
        await page.getByRole('button', { name: 'Pause', exact: true }).click();
        const partial = await page.locator('.formula-bar strong').textContent();
        await page.clock.runFor(10000);
        await page.getByRole('button', { name: 'Resume', exact: true }).click();
        await page.clock.runFor(3050);
        assert.equal(await page.locator('.formula-bar strong').textContent(), partial);
        recovered = true;
      }
      if (step.code === 'Enter') {
        assert.equal(await page.locator('.score-total').textContent(), initialScore);
        assert.equal(await page.locator('.changed-cell').count(), 0);
        assert.equal(await page.locator('.formula-bar strong').textContent(), expected.get(id));
        for (const width of [1440, 960, 390]) {
          await page.setViewportSize({ width, height: 900 });
          assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true, `${id} fits ${width}px.`);
          if (width >= 960) {
            const keys = await page.locator('.key-hints').boundingBox();
            const sheet = await page.locator('.sheet-panel').boundingBox();
            assert.ok(keys.y + keys.height <= 900 && sheet.y + sheet.height <= 900, `${id}: visible keys and sheet at ${width}px.`);
          }
        }
        await page.setViewportSize({ width: 1440, height: 900 });
        if (id === 'xlookup-rate') await page.screenshot({ path: 'test-results/xlookup-references.png', fullPage: true });
      }
      if (step.chord) {
        const codes = step.chord.split('+').map(physical);
        for (const code of codes) await page.keyboard.down(code);
        for (const code of [...codes].reverse()) await page.keyboard.up(code);
      } else {
        const characters = { '(': 'Shift+Digit9', ')': 'Shift+Digit0', '"': 'Shift+Quote', '<': 'Shift+Comma' };
        await page.keyboard.press(characters[step.character] ?? step.character?.toLowerCase() ?? physical(step.code));
      }
      if (step.code === 'F4') {
        anchoredRanges += 1;
        assert.match(await page.locator('.formula-bar strong').textContent(), anchoredRanges === 1 ? /\$B\$2:\$B\$5/ : /\$C\$2:\$C\$5/);
      }
    }
    await page.locator('[data-phase="success"]').waitFor();
    assert.equal(await page.locator('.formula-bar strong').textContent(), expected.get(id));
    assert.equal(await page.locator('.changed-cell').count(), 1);
    if (id === 'countif-negative') await page.screenshot({ path: 'test-results/countif-complete.png', fullPage: true });
    if (id === 'sumif-debt') await page.screenshot({ path: 'test-results/sumif-complete.png', fullPage: true });
    await page.clock.runFor(1150);
  }
  assert.equal(seen.size, 6, 'All six functions must appear once in the entry bag.');
  assert.deepEqual(errors, []);
  console.log('Six-formula browser checks passed: syntax, quotes/commas, keyboard ranges, useful anchoring, recovery/pause, Enter-only awards and responsive hints.');
} finally {
  await browser.close();
}
