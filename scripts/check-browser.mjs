import assert from 'node:assert/strict';
import { existsSync, mkdirSync } from 'node:fs';
import { chromium } from 'playwright';

const appUrl = process.env.APP_URL ?? 'http://127.0.0.1:3000';
const executablePath = process.env.CHROMIUM_EXECUTABLE
  ?? (existsSync('/usr/bin/chromium') ? '/usr/bin/chromium' : undefined);
const browser = await chromium.launch({ executablePath, args: ['--no-sandbox'] });
const page = await browser.newPage({ viewport: { width: 1440, height: 1080 } });
const browserErrors = [];
page.on('pageerror', error => browserErrors.push(error.message));
page.on('response', response => {
  if (response.status() >= 400 && new URL(response.url()).origin === new URL(appUrl).origin) {
    browserErrors.push(`${response.status()} ${response.url()}`);
  }
});

async function assertPhase(expected) {
  await page.locator(`[data-phase="${expected}"]`).waitFor();
}

async function completeDisplayedPrompt() {
  if (await page.locator('[data-input-kind]').getAttribute('data-input-kind') === 'ordered') {
    const remaining = await page.locator('kbd[data-code]:not(.key-accepted)').evaluateAll(keys => keys.map(key => key.dataset.code));
    for (const code of remaining) await page.keyboard.press(code === 'Alt' ? 'AltLeft' : code);
    await page.locator('[data-phase="success"]').waitFor();
    await page.clock.runFor(1);
    return;
  }
  const codes = await page.locator('[data-code]').evaluateAll(keys => keys.map(key => key.dataset.code));
  assert.ok(codes.length >= 2, 'The prompt must display every required chord key.');
  const physicalCodes = codes.map(code => code === 'Control' ? 'ControlLeft' : code === 'Shift' ? 'ShiftRight' : code);
  for (const code of [...physicalCodes].reverse()) await page.keyboard.down(code);
  await assertPhase('success');
  for (const code of physicalCodes) await page.keyboard.up(code);
}

try {
  const clockStart = new Date('2030-01-01T00:00:00Z');
  await page.clock.install({ time: clockStart });
  await page.clock.pauseAt(new Date(clockStart.getTime() + 1_000));
  await page.goto(appUrl);
  await assertPhase('ready');
  const startButton = page.getByRole('button', { name: 'Start Round', exact: true });
  const originalButton = await startButton.elementHandle();
  await page.clock.runFor(250);
  assert.equal(await originalButton.evaluate(button => button.isConnected), true, 'Start must survive render ticks.');
  await startButton.click();
  await assertPhase('playing');
  const firstPrompt = await page.locator('[data-prompt-id]').getAttribute('data-prompt-id');
  await completeDisplayedPrompt();
  mkdirSync('test-results', { recursive: true });
  await page.screenshot({ path: 'test-results/chord-success.png', fullPage: true });
  await page.clock.runFor(1_050);
  await assertPhase('success');
  await page.clock.runFor(100);
  await assertPhase('playing');
  assert.notEqual(await page.locator('[data-prompt-id]').getAttribute('data-prompt-id'), firstPrompt);
  await page.keyboard.down('ControlLeft');
  await page.keyboard.press('KeyX');
  await assertPhase('playing');
  await page.keyboard.up('ControlLeft');
  await completeDisplayedPrompt();
  await page.getByRole('button', { name: 'Pause', exact: true }).click();
  await assertPhase('paused');
  await page.clock.runFor(15_000);
  await assertPhase('paused');
  await page.getByRole('button', { name: 'Resume', exact: true }).click();
  await assertPhase('countdown');
  await page.clock.runFor(2_950);
  await assertPhase('countdown');
  await page.clock.runFor(100);
  await assertPhase('success');
  await page.clock.runFor(1_150);
  await assertPhase('playing');
  await page.evaluate(() => window.dispatchEvent(new Event('blur')));
  await assertPhase('paused');
  await page.getByRole('button', { name: 'Resume', exact: true }).click();
  await page.clock.runFor(3_050);
  await assertPhase('playing');
  await page.clock.fastForward(90_000);
  await assertPhase('results');
  await page.getByRole('button', { name: 'Replay', exact: true }).click();
  await assertPhase('playing');
  await page.reload();
  await assertPhase('ready');
  assert.deepEqual(await page.evaluate(() => Object.keys(localStorage).filter(key => /score|best|history/i.test(key))), []);

  for (const width of [1440, 960, 390]) {
    await page.setViewportSize({ width, height: 1000 });
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true, `No horizontal overflow at ${width}px.`);
  }
  assert.deepEqual(browserErrors, []);
  console.log('Browser flow passed: start, reverse chord, recovery, success hold, pause/countdown, blur, results, replay and responsive layout.');
} finally {
  await browser.close();
}
