import assert from 'node:assert/strict';
import { existsSync, mkdirSync } from 'node:fs';
import { chromium } from 'playwright';
import { completeDisplayedPrompt } from './complete-displayed-prompt.mjs';

const origin = process.env.APP_URL ?? 'http://127.0.0.1:3000';
const executablePath = process.env.CHROMIUM_EXECUTABLE ?? (existsSync('/usr/bin/chromium') ? '/usr/bin/chromium' : undefined);
const browser = await chromium.launch({ executablePath, args: ['--no-sandbox'] });
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
await page.addInitScript(() => { Math.random = () => 0; });
const errors = [];
page.on('pageerror', error => errors.push(error.message));
const run = page.getByRole('status', { name: 'Themed run' });
const score = () => page.locator('.score-total').textContent();

async function startRound() {
  await page.goto(origin);
  await page.getByRole('button', { name: 'Start Round', exact: true }).click();
}
async function ordinaryPrompts(count) {
  for (let index = 0; index < count; index += 1) {
    assert.equal(await run.count(), 0, 'Runs must leave five ordinary prompts between them.');
    await completeDisplayedPrompt(page);
    await page.clock.runFor(1150);
  }
}

try {
  const start = new Date('2030-01-01T00:00:00Z');
  await page.clock.install({ time: start });
  await page.clock.pauseAt(new Date(start.getTime() + 1000));
  await startRound();
  await ordinaryPrompts(5);
  await run.waitFor();
  const length = Number(await run.getAttribute('data-run-size'));
  const bonus = Number(await run.getAttribute('data-run-base'));
  assert.ok(length === 2 || length === 3);
  const runIds = [];
  mkdirSync('test-results', { recursive: true });
  await page.screenshot({ path: 'test-results/themed-run-progress.png', fullPage: true });
  await page.getByRole('button', { name: 'Pause', exact: true }).click();
  const frozenClock = await page.locator('.round-clock').textContent();
  await page.clock.runFor(10000);
  assert.equal(await page.locator('.round-clock').textContent(), frozenClock);
  assert.equal(await run.getAttribute('data-run-step'), '1');
  await page.getByRole('button', { name: 'Resume', exact: true }).click();
  await page.clock.runFor(3050);
  for (let index = 0; index < length; index += 1) {
    assert.equal(Number(await run.getAttribute('data-run-step')), index + 1);
    runIds.push(await page.locator('[data-prompt-id]').getAttribute('data-prompt-id'));
    await completeDisplayedPrompt(page);
    if (index < length - 1) await page.clock.runFor(1150);
  }
  assert.equal(new Set(runIds).size, length);
  assert.equal(Number(await page.locator('.arena').getAttribute('data-run-award')), bonus);
  assert.match(await run.textContent(), /FLAWLESS/);
  await page.locator('.screen-celebration[data-kind="run"]').waitFor();
  await page.screenshot({ path: 'test-results/themed-run-bonus.png', fullPage: true });
  const awardedScore = await score();
  await page.getByRole('button', { name: 'Pause', exact: true }).click();
  await page.getByRole('button', { name: 'Resume', exact: true }).click();
  await page.clock.runFor(3050);
  assert.equal(await score(), awardedScore);
  assert.equal(await page.locator('.screen-celebration').count(), 0, 'Resume cannot replay an achievement.');
  await page.clock.runFor(1150);
  await ordinaryPrompts(5);
  await run.waitFor();
  const failedLength = Number(await run.getAttribute('data-run-size'));
  await page.keyboard.press('KeyZ');
  assert.equal(await run.getAttribute('data-flawless'), 'false');
  assert.match(await run.textContent(), /BONUS LOST/);
  for (let index = 0; index < failedLength; index += 1) {
    await completeDisplayedPrompt(page);
    if (index < failedLength - 1) await page.clock.runFor(1150);
  }
  assert.equal(Number(await page.locator('.arena').getAttribute('data-run-award')), 0);
  assert.equal(await page.locator('.screen-celebration[data-kind="run"]').count(), 0);
  await startRound();
  await page.clock.runFor(30050);
  await completeDisplayedPrompt(page);
  await page.clock.runFor(1150);
  assert.equal(await page.locator('.arena').getAttribute('data-difficulty'), '2');
  await page.clock.runFor(30050);
  await completeDisplayedPrompt(page);
  await page.clock.runFor(1150);
  assert.equal(await page.locator('.arena').getAttribute('data-difficulty'), '3');
  for (const width of [1440, 960, 390]) {
    await page.setViewportSize({ width, height: 900 });
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true);
  }
  assert.deepEqual(errors, []);
  console.log('Run browser checks passed: five-prompt spacing, distinct related entries, pause, flawless bonus/callout, failure recovery and difficulty levels.');
} finally {
  await browser.close();
}
