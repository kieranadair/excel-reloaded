import { completeOrderedPrompt } from './complete-ordered-prompt.mjs';

export async function completeDisplayedPrompt(page, reverseChord = false) {
  if (await completeOrderedPrompt(page)) return;
  const codes = await page.locator('kbd[data-code]').evaluateAll(keys => keys.map(key => key.dataset.code));
  const physical = codes.map(code => ({ Control: 'ControlLeft', Shift: 'ShiftRight', Alt: 'AltLeft', Meta: 'MetaLeft' })[code] ?? code);
  for (const code of reverseChord ? [...physical].reverse() : physical) await page.keyboard.down(code);
  await page.locator('[data-phase="success"]').waitFor();
  for (const code of physical) await page.keyboard.up(code);
  await page.clock.runFor(1);
}

export async function advanceToPrompt(page, id) {
  for (let index = 0; index < 40; index += 1) {
    if (await page.locator('[data-prompt-id]').getAttribute('data-prompt-id') === id) return;
    await completeDisplayedPrompt(page);
    await page.clock.runFor(1150);
  }
  throw new Error(`Prompt ${id} was not encountered within a catalogue pass.`);
}
