import { expect, it } from 'vitest';
import { attackFrame, createBattleCallouts, createBattleCelebrations, knockoutFrame } from './battle-effects';
it('shows travelling effects before contact and damage only after arrival', () => {
  expect(attackFrame(700, 720)).toMatchObject({ flying: false, contact: false });
  expect(attackFrame(1000, 720)).toMatchObject({ flying: true, contact: false });
  expect(attackFrame(1520, 720)).toMatchObject({ flying: false, contact: true });
  expect(attackFrame(2520, 720).done).toBe(true);
});
it('finishes a final projectile before charging, then ejects the loser before replay', () => {
  expect(knockoutFrame(1000, 1520)).toMatchObject({ charge: 0, exit: 0, ready: false });
  expect(knockoutFrame(2170, 1520)).toMatchObject({ charge: 1, impact: true, exit: 0, ready: false });
  expect(knockoutFrame(3170, 1520)).toMatchObject({ exit: 1, ready: false });
  expect(knockoutFrame(3620, 1520).ready).toBe(true);
});
it('avoids immediate battle callout repeats independently for each fighter', () => {
  const choose = createBattleCallouts(() => 0);
  expect(choose(0)).toBe('CELLSTRIKE');
  expect(choose(1)).toBe('CELLSTRIKE');
  expect(choose(0)).toBe('GRIDBREAKER');
  expect(choose(1)).toBe('GRIDBREAKER');
});

it('pairs each visible special with a non-repeating move and message even without a live avatar reaction', () => {
  const choose = createBattleCelebrations(() => 0);
  expect(choose(0, 'robocopy')).toEqual({ signatureIndex: 0, callout: 'CELLSTRIKE' });
  expect(choose(0, 'robocopy')).toEqual({ signatureIndex: 1, callout: 'GRIDBREAKER' });
  expect(choose(1, 'nia-array')).toEqual({ signatureIndex: 0, callout: 'CELLSTRIKE' });
});

it('sends an ordinary hit across the arena before revealing damage', () => {
  expect(attackFrame(0)).toMatchObject({ flying: true, contact: false });
  expect(attackFrame(225)).toMatchObject({ flying: true, progress: .5, contact: false });
  expect(attackFrame(450)).toMatchObject({ flying: false, contact: true });
});
