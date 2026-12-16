import { expect, it } from 'vitest';
import { attackFrame, battleCelebration, knockoutFrame } from './battle-effects';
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
it('sends an ordinary hit across the arena before revealing damage', () => {
  expect(attackFrame(0)).toMatchObject({ flying: true, contact: false });
  expect(attackFrame(225)).toMatchObject({ flying: true, progress: .5, contact: false });
  expect(attackFrame(450)).toMatchObject({ flying: false, contact: true });
});

it('resolves the same themed payload without depending on the local seat', () => {
  const attack = { id: 5, side: 0 as const, damage: 60, special: true, specialOrdinal: 1, atMs: 10000 };
  expect(battleCelebration({ ...attack, side: 1 }, 'robocopy')).toEqual(battleCelebration(attack, 'robocopy'));
});

it('keeps entrance taglines out of battle dialogue while avoiding repeats across every character', async () => {
  const { characters } = await import('./character');
  for (const character of Object.keys(characters) as (keyof typeof characters)[]) {
    let previous: ReturnType<typeof battleCelebration> | undefined;
    for (let ordinal = 1; ordinal < 30; ordinal++) {
      const celebration = battleCelebration({ id: ordinal * 5, side: 0, special: true, specialOrdinal: ordinal, damage: 60, atMs: ordinal * 8700 }, character);
      expect(celebration.callout.toUpperCase()).not.toBe(characters[character].tagline.toUpperCase());
      expect(celebration.callout).not.toBe(previous?.callout);
      expect(celebration.signatureIndex).not.toBe(previous?.signatureIndex);
      previous = celebration;
    }
  }
});
