import { describe, expect, it } from 'vitest';
import { FINANCE_PROMPTS } from './finance-content';
import { createRound, roundReducer } from './round';
import type { RoundState } from './types';

function start(column: boolean) {
  const entry = FINANCE_PROMPTS.find(prompt => prompt.id === 'delete-structure')!;
  const variant = entry.variants!.find(variant => variant.id === (column ? 'column' : 'standard'))!;
  return roundReducer(createRound({ prompts: [{ ...entry, ...variant, id: entry.id, variants: undefined }] }), { type: 'start' });
}
function press(state: RoundState, code: string) { return roundReducer(state, { type: 'keyDown', code }); }
function release(state: RoundState, code: string) { return roundReducer(state, { type: 'keyUp', code }); }

for (const column of [false, true]) describe(column ? 'select then delete column' : 'select then delete row', () => {
  it('requires selection before deletion, retains it after a mistake, and permits modifier rollover', () => {
    let state = start(column);
    state = press(press(state, 'ControlLeft'), 'Minus');
    expect(state.phase).toBe('playing');
    expect(state.acceptedKeys).toHaveLength(0);
    state = release(release(state, 'Minus'), 'ControlLeft');
    const modifier = column ? 'ControlLeft' : 'ShiftLeft';
    state = press(press(state, modifier), 'Space');
    expect(state.acceptedKeys).toHaveLength(1);
    const frame = state.prompt.sheet.frames!.find(frame => frame.afterStep === 1)!;
    expect(frame.appearance?.selectionMode).toBe(column ? 'columns' : 'rows');
    expect(state.prompt.sheet.appearance?.before.selectionMode).toBe('cells');
    state = release(state, 'Space');
    state = release(press(state, 'KeyZ'), 'KeyZ');
    expect(state.acceptedKeys).toHaveLength(1);
    if (!column) state = press(release(state, modifier), 'ControlLeft');
    state = press(state, 'Minus');
    expect(state.phase).toBe('success');
    expect(state.streak).toBe(0);
  });
});
