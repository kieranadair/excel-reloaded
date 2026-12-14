import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { expect, it } from 'vitest';
import { CommandPanel } from './CommandPanel';
import { createRound } from '../game/round';
import { BattleSpecial, type BattleEffect } from './BattleSpecial';
import { characters, characterIds } from '../presentation/character';
import { extensions } from '../presentation/battle-effects';

const ordinary: BattleEffect = { id: 1, side: 0, damage: 20, start: 0, characterId: 'max-cells' };
const render = (effect: BattleEffect, age: number) => renderToStaticMarkup(createElement(BattleSpecial, { effect, age }));
it('renders ordinary projectiles in either direction and shows impact/damage only on arrival', () => {
  for (const side of [0, 1] as const) {
    const flight = render({ ...ordinary, side }, 225);
    expect(flight).toContain('battle-normal-shot');
    expect(flight).not.toContain('−20');
    const contact = render({ ...ordinary, side }, 450);
    expect(contact).not.toContain('battle-normal-shot');
    expect(contact).toContain('battle-normal-impact');
    expect(contact).toContain('−20');
  }
});
it('extends every single-player signature with its own payload and contact callout', () => {
  for (const characterId of characterIds) {
    characters[characterId].signatures.forEach((move, signatureIndex) => {
      const { launch, shape } = extensions[characterId][signatureIndex];
      const effect = { ...ordinary, characterId, signatureIndex, callout: 'CELLSTRIKE' };
      const flight = render(effect, launch + 400);
      expect(flight).toContain(`data-move="${move.name}"`);
      expect(flight).toContain(`shape-${shape}`);
      expect(flight).not.toContain('CELLSTRIKE');
      const contact = render(effect, launch + 800);
      expect(contact).toContain('CELLSTRIKE');
      expect(contact).toContain('−20');
    });
  }
});

it('shows a miss marker over the inputs only when battle feedback requests one', () => {
  const state = createRound();
  const normal = renderToStaticMarkup(createElement(CommandPanel, { state }));
  expect(normal).not.toContain('Incorrect key');
  const missed = renderToStaticMarkup(createElement(CommandPanel, { state, miss: 1 }));
  expect(missed).toContain('aria-label="Incorrect key"');
  expect(missed).toContain('battle-input-miss');
  expect(missed).toContain('key-hints');
});
