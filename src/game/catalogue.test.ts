import { expect, it } from 'vitest';
import { createRound, roundReducer } from './round';
import { CHORD_PROMPTS, GAME_PROMPTS } from './content';
import type { GamePrompt } from './types';

it('selects a scenario after its entry without changing the sampling identity or shrinking its deadline', () => {
  const base = CHORD_PROMPTS[0];
  const entry: GamePrompt = {
    ...base,
    variants: [
      { id: 'quarterly', difficulty: 1, instruction: 'Quarterly', keys: base.keys, sheet: base.sheet },
      { id: 'annual', difficulty: 1, instruction: 'Annual', keys: base.keys, sheet: { ...base.sheet, heading: 'ANNUAL' }, deadlineMs: 8_000 },
      { id: 'extended', difficulty: 2, instruction: 'Extended', keys: base.keys, sheet: base.sheet, deadlineMs: 12_000 },
    ],
  };
  const state = roundReducer(createRound({ prompts: [entry], random: () => 0.99 }), { type: 'start' });
  expect(state.prompt.id).toBe(base.id);
  expect(state.prompt.variantId).toBe('annual');
  expect(state.prompt.instruction).toBe('Annual');
  expect(state.prompt.sheet.heading).toBe('ANNUAL');
  expect(state.promptRemainingMs).toBe(8_000);
});

it('opens Accounting currency selection after N and waits for Enter to apply US dollars', async () => {
  const { FINANCE_PROMPTS } = await import('./finance-content');
  const entry = FINANCE_PROMPTS.find(prompt => prompt.id === 'accounting-format')!;
  let state = roundReducer(createRound({ prompts: [entry] }), { type: 'start' });
  for (const code of ['AltLeft', 'KeyH', 'KeyA', 'KeyN']) {
    state = roundReducer(state, { type: 'keyDown', code });
    state = roundReducer(state, { type: 'keyUp', code });
  }
  expect(state.phase).toBe('playing');
  expect(state.score).toBe(0);
  state = roundReducer(state, { type: 'keyDown', code: 'Enter' });
  expect(state.phase).toBe('success');
  expect(state.errors).toBe(0);
  expect(state.score).toBe(50_000);
});

const physicalCode = (code: string) => ({ Control: 'ControlLeft', Shift: 'ShiftRight', Alt: 'AltLeft' })[code] ?? code;

it('covers the supported 27 shortcut families with distinct sampling identities', () => {
  const shortcuts = GAME_PROMPTS.filter(prompt => prompt.kind !== 'formula');
  expect(shortcuts.length).toBe(39);
  expect(new Set(GAME_PROMPTS.map(prompt => prompt.id)).size).toBe(54);
  expect([...new Set(shortcuts.map(prompt => prompt.family))].sort()).toEqual([
    'audit-model', 'worksheet-management', 'decimal-places', 'sort-records', 'pivot-table',
    'accounting-format', 'autofilter', 'autofit', 'autosum', 'bold', 'currency-format',
    'delete-structure', 'fill-down', 'fill-right', 'freeze-panes', 'gridlines', 'group-details',
    'insert-structure', 'jump-data-edge', 'number-format', 'outline-border', 'paste-special',
    'percentage-format', 'reference-cycle', 'select-data-edge', 'select-structure',
    'trace-references',
  ].sort());
});

for (const entry of GAME_PROMPTS) {
  const scenarios = entry.variants?.map(variant => ({ ...entry, ...variant, id: entry.id, variants: undefined }))
    ?? entry.fixtures?.map(sheet => ({ ...entry, sheet, fixtures: undefined })) ?? [entry];
  for (const [index, scenario] of scenarios.entries()) {
    it(`completes ${entry.id} scenario ${index + 1} through the public keyboard boundary`, () => {
      let state = roundReducer(createRound({ prompts: [scenario] }), { type: 'start' });
      const press = (code: string, key?: string) => { state = roundReducer(state, { type: 'keyDown', code: physicalCode(code), key }); };
      const release = () => {
        for (const code of state.heldCodes) state = roundReducer(state, { type: 'keyUp', code });
      };
      if (scenario.kind === 'chord') {
        for (const step of [...scenario.keys].reverse()) press(step.code);
      } else {
        for (const step of scenario.keys) {
          if (step.chord) for (const code of [...step.chord].reverse()) press(code);
          else press(step.code, step.character?.toLowerCase());
          release();
        }
      }
      expect(state.errors).toBe(0);
      expect(state.phase).toBe('success');
      expect(state.completions).toBe(1);
      expect(state.score).toBeGreaterThan(0);
    });
  }
}

it('never offers browser-tab navigation keys in any catalogue scenario', () => {
  for (const entry of GAME_PROMPTS) {
    for (const scenario of [entry, ...(entry.variants ?? [])]) {
      for (const input of scenario.keys) {
        expect([input.code, ...(input.chord ?? [])]).not.toEqual(expect.arrayContaining(['PageUp']));
        expect([input.code, ...(input.chord ?? [])]).not.toEqual(expect.arrayContaining(['PageDown']));
      }
    }
  }
});
