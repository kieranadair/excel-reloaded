import { expect, it } from 'vitest';
import { createCharacterPlayback } from './character-playback';

it('finishes a signature through ordinary keypresses without restarting the move', () => {
  const playback = createCharacterPlayback('nia-array', { action: 'idle', id: 0 });
  playback.observe({ action: 'milestone', id: 1, signatureIndex: 2 });
  playback.advance(700);
  playback.observe({ action: 'input', id: 2, basicIndex: 1 });
  expect(playback.snapshot()).toMatchObject({ reaction: { signatureIndex: 2 }, elapsedMs: 700 });
  playback.advance(1300);
  expect(playback.snapshot()).toMatchObject({ reaction: { action: 'idle' }, elapsedMs: 0 });
});

it('freezes a signature during pause and resumes its remaining duration', () => {
  const playback = createCharacterPlayback('nia-array', { action: 'milestone', id: 1, signatureIndex: 0 });
  playback.advance(800);
  playback.advance(6000, true);
  expect(playback.snapshot().elapsedMs).toBe(800);
  playback.advance(1199);
  expect(playback.snapshot().reaction.signatureIndex).toBe(0);
  playback.advance(1);
  expect(playback.snapshot().reaction.action).toBe('idle');
});

it('interrupts on a miss, allows a new earned signature and ignores the same event on rerender', () => {
  const playback = createCharacterPlayback('nia-array', { action: 'milestone', id: 1, signatureIndex: 0 });
  playback.advance(600);
  playback.observe({ action: 'miss', id: 2 });
  expect(playback.snapshot()).toMatchObject({ reaction: { action: 'miss' }, elapsedMs: 0 });
  playback.observe({ action: 'milestone', id: 3, signatureIndex: 1 });
  playback.advance(300);
  playback.observe({ action: 'milestone', id: 3, signatureIndex: 1 });
  expect(playback.snapshot()).toMatchObject({ reaction: { signatureIndex: 1 }, elapsedMs: 300 });
});
