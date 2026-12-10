import { describe, expect, it } from 'vitest';
import { FINANCE_PROMPTS } from './finance-content';
import { createRound, roundReducer } from './round';
import type { RoundState } from './types';

function start(column: boolean) {
  const entry = FINANCE_PROMPTS.find(prompt => prompt.id === 'insert-structure')!;
  const variant = entry.variants!.find(variant => variant.id === (column ? 'column' : 'standard'))!;
  return roundReducer(createRound({ prompts: [{ ...entry, ...variant, id: entry.id, variants: undefined }] }), { type: 'start' });
}
const press = (state: RoundState, code: string) => roundReducer(state, { type: 'keyDown', code });
const release = (state: RoundState, code: string) => roundReducer(state, { type: 'keyUp', code });

for (const column of [false, true]) describe(column ? 'select then insert column' : 'select then insert row', () => {
  it('shows cell selection first, selects the whole axis, then inserts with held-modifier rollover', () => {
    let state = start(column);
    expect(state.prompt.sheet.appearance?.before.selectionMode).toBe('cells');
    const modifier = column ? 'ControlLeft' : 'ShiftLeft';
    state = press(press(state, modifier), 'Space');
    expect(state.errors).toBe(0);
    expect(state.acceptedKeys).toHaveLength(1);
    expect(state.phase).toBe('playing');
    expect(state.score).toBe(0);
    expect(state.prompt.sheet.frames?.[0].appearance?.selectionMode).toBe(column ? 'columns' : 'rows');
    state = release(state, 'Space');
    state = press(state, column ? 'ShiftRight' : 'ControlRight');
    state = press(state, 'Equal');
    expect(state.phase).toBe('success');
    expect(state.errors).toBe(0);
    expect(state.score).toBe(50_000);
  });

  it('requires selection before insert and preserves it after a mistake and pause', () => {
    let state = start(column);
    for (const code of ['ControlLeft', 'ShiftLeft', 'Equal']) state = press(state, code);
    expect(state.phase).toBe('playing');
    expect(state.acceptedKeys).toHaveLength(0);
    for (const code of ['Equal', 'ShiftLeft', 'ControlLeft']) state = release(state, code);
    state = press(press(state, column ? 'ControlLeft' : 'ShiftLeft'), 'Space');
    for (const code of [...state.heldCodes]) state = release(state, code);
    state = release(press(state, 'KeyZ'), 'KeyZ');
    expect(state.acceptedKeys).toHaveLength(1);
    state = roundReducer(state, { type: 'pause' });
    state = roundReducer(state, { type: 'resume' });
    state = roundReducer(state, { type: 'tick', elapsedMs: 3000 });
    for (const code of ['ControlRight', 'ShiftLeft', 'Equal']) state = press(state, code);
    expect(state.phase).toBe('success');
    expect(state.streak).toBe(0);
  });
});
