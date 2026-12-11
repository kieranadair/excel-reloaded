import { describe, expect, it } from 'vitest';
import { FINANCE_PROMPTS } from './finance-content';
import { createRound, roundReducer } from './round';
import type { RoundState } from './types';

function start(column = false, many = false) {
  const entry = FINANCE_PROMPTS.find(prompt => prompt.id === (many ? 'insert-many-rows' : 'insert-structure'))!;
  const variant = entry.variants?.find(variant => variant.id === (column ? 'column' : 'standard'));
  return roundReducer(createRound({ prompts: [{ ...entry, ...variant, id: entry.id, variants: undefined }] }), { type: 'start' });
}
const press = (state: RoundState, code: string) => roundReducer(state, { type: 'keyDown', code });
const release = (state: RoundState, code: string) => roundReducer(state, { type: 'keyUp', code });
const releaseAll = (state: RoundState) => state.heldCodes.reduce((next, code) => release(next, code), state);
function insertChord(state: RoundState) {
  for (const code of ['ControlLeft', 'ShiftRight', 'Equal']) state = press(state, code);
  return releaseAll(state);
}

for (const column of [false, true]) describe(column ? 'insert one column through dialog' : 'insert one row through dialog', () => {
  it('opens the dialog, highlights the chosen option and waits for Enter', () => {
    let state = insertChord(start(column));
    expect(state.errors).toBe(0);
    expect(state.prompt.dialog?.title).toBe('Insert');
    expect(state.prompt.title).toBe(column ? 'INSERT ONE COLUMN' : 'INSERT ONE ROW');
    expect(state.prompt.dialog?.afterStep).toBe(1);
    expect(state.acceptedKeys).toHaveLength(1);
    expect(state.score).toBe(0);
    state = releaseAll(press(state, column ? 'KeyC' : 'KeyR'));
    expect(state.acceptedKeys).toHaveLength(2);
    expect(state.prompt.dialog?.selectedOption).toBe(column ? 'Entire column' : 'Entire row');
    expect(state.phase).toBe('playing');
    state = press(state, 'Enter');
    expect(state.phase).toBe('success');
    expect(state.errors).toBe(0);
  });
  it('preserves the dialog path after a wrong key and pause', () => {
    let state = insertChord(start(column));
    state = releaseAll(press(state, 'Enter'));
    expect(state.acceptedKeys).toHaveLength(1);
    state = roundReducer(state, { type: 'pause' });
    state = roundReducer(state, { type: 'resume' });
    state = roundReducer(state, { type: 'tick', elapsedMs: 3000 });
    state = releaseAll(press(state, column ? 'KeyC' : 'KeyR'));
    state = press(state, 'Enter');
    expect(state.phase).toBe('success');
    expect(state.streak).toBe(0);
  });
});

for (const column of [false, true]) it(`inserts two ${column ? 'columns' : 'rows'} with separate presses after selecting once`, () => {
  let state = start(column, true);
  state = press(press(state, column ? 'ControlLeft' : 'ShiftLeft'), 'Space');
  state = releaseAll(state);
  expect(state.acceptedKeys).toHaveLength(1);
  state = press(press(press(state, 'ControlLeft'), 'ShiftLeft'), 'Equal');
  expect(state.acceptedKeys).toHaveLength(2);
  expect(state.phase).toBe('playing');
  expect(state.score).toBe(0);
  const firstFrame = state.prompt.sheet.frames![1];
  if (column) expect(firstFrame.rows![0].extraCells![0].before).toBe('1,250');
  else expect(firstFrame.rows).toHaveLength(state.prompt.sheet.rows.length + 1);
  state = roundReducer(state, { type: 'keyDown', code: 'Equal', repeat: true });
  expect(state.acceptedKeys).toHaveLength(2);
  state = release(state, 'Equal');
  state = press(state, 'Equal');
  expect(state.phase).toBe('success');
  expect(state.errors).toBe(0);
  if (column) expect(state.prompt.sheet.afterRows![0].extraCells!.map(cell => cell.before)).toEqual(['—', '1,250']);
  else expect(state.prompt.sheet.afterRows).toHaveLength(state.prompt.sheet.rows.length + 2);
});

it('selects the matching column title and dialog options through the scenario sampler', () => {
  const entry = FINANCE_PROMPTS.find(prompt => prompt.id === 'insert-structure')!;
  let state = roundReducer(createRound({ prompts: [entry], random: () => 0.99 }), { type: 'start' });
  state = roundReducer(state, { type: 'tick', elapsedMs: 30_000 });
  expect(state.prompt.variantId).toBe('column');
  expect(state.prompt.title).toBe('INSERT ONE COLUMN');
  expect(state.prompt.dialog?.selectedOption).toBe('Entire column');
});
