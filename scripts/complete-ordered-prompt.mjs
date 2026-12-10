export async function completeOrderedPrompt(page) {
  if (await page.locator('[data-input-kind]').getAttribute('data-input-kind') === 'chord') return false;
  const remaining = await page.locator('kbd[data-code]:not(.key-accepted)').evaluateAll(keys => keys.map(key => ({
    code: key.dataset.code, character: key.dataset.character, chord: key.dataset.chord,
  })));
  for (const step of remaining) {
    if (step.chord) {
      const codes = step.chord.split('+').map(code => code === 'Control' ? 'ControlLeft' : code === 'Shift' ? 'ShiftLeft' : code);
      for (const code of codes) await page.keyboard.down(code);
      for (const code of [...codes].reverse()) await page.keyboard.up(code);
    } else {
      await page.keyboard.press(step.character ?? (step.code === 'Alt' ? 'AltLeft' : step.code));
    }
  }
  await page.locator('[data-phase="success"]').waitFor();
  await page.clock.runFor(1);
  return true;
}
