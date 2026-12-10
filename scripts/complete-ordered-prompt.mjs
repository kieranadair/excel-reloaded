export async function completeOrderedPrompt(page) {
  if (await page.locator('[data-input-kind]').getAttribute('data-input-kind') !== 'ordered') return false;
  const remaining = await page.locator('kbd[data-code]:not(.key-accepted)').evaluateAll(keys => keys.map(key => key.dataset.code));
  for (const code of remaining) await page.keyboard.press(code === 'Alt' ? 'AltLeft' : code);
  await page.locator('[data-phase="success"]').waitFor();
  await page.clock.runFor(1);
  return true;
}
