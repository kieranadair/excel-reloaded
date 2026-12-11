import { expect, it } from 'vitest';
import { WORKBOOK_PROMPTS } from './workbook-content';
import { createRound, roundReducer } from './round';
import type { GamePrompt, RoundState } from './types';

function start(id: string, variant?: string): RoundState {
  const entry = WORKBOOK_PROMPTS.find(prompt => prompt.id === id)!;
  const scenario = entry.variants?.find(item => item.id === variant);
  const prompt: GamePrompt = { ...entry, ...scenario, variants: undefined };
  return roundReducer(createRound({ prompts: [prompt] }), { type: 'start' });
}
function tap(state: RoundState, code: string, key?: string): RoundState {
  return roundReducer(roundReducer(state, { type: 'keyDown', code, key }), { type: 'keyUp', code });
}
function enter(state: RoundState, codes: string[]): RoundState {
  for (const code of codes) state = tap(state, code, code.startsWith('Key') ? code.slice(3).toLowerCase() : undefined);
  return state;
}

it('requires the target name and Enter before renaming the active worksheet', () => {
  let state = enter(start('rename-worksheet'), ['AltLeft', 'KeyH', 'KeyO', 'KeyR', 'KeyD', 'KeyA', 'KeyT', 'KeyA']);
  expect(state.phase).toBe('playing');
  expect(state.score).toBe(0);
  expect(state.prompt.sheet.tabs).toEqual(['FORECAST', 'VALUATION']);
  state = tap(state, 'Enter');
  expect(state.phase).toBe('success');
  expect(state.prompt.sheet.afterTabs).toEqual(['DATA', 'VALUATION']);
  expect(state.prompt.sheet.appearance?.after.activeTab).toBe('DATA');
  expect(state.errors).toBe(0);
});

it('inserts and activates a new blank worksheet using Shift+F11', () => {
  let state = start('insert-worksheet');
  state = roundReducer(state, { type: 'keyDown', code: 'ShiftLeft' });
  expect(state.phase).toBe('playing');
  state = roundReducer(state, { type: 'keyDown', code: 'F11' });
  expect(state.phase).toBe('success');
  expect(state.prompt.sheet.afterTabs).toEqual(['Sheet2', 'FORECAST', 'VALUATION']);
  expect(state.prompt.sheet.appearance?.after.activeTab).toBe('Sheet2');
  expect(state.prompt.sheet.afterRows!.every(row => row.after === '—')).toBe(true);
  expect(state.completions).toBe(1);
  expect(state.errors).toBe(0);
});

for (const [variant, key, before, after] of [
  ['increase', 'Digit0', '12.3%', '12.35%'],
  ['decrease', 'Digit9', '12.35%', '12.3%'],
]) it(`changes displayed decimal precision ${variant} without rounding the stored figure`, () => {
  let state = start('decimal-places', variant);
  expect(state.prompt.sheet.rows[0].before).toBe(before);
  state = enter(state, ['AltLeft', 'KeyH', key]);
  expect(state.phase).toBe('success');
  expect(state.prompt.sheet.rows[0].after).toBe(after);
  expect(state.prompt.sheet.formula).toContain('12.345%');
  expect(state.errors).toBe(0);
});

for (const [variant, key, invoices, regions, revenues] of [
  ['ascending', 'KeyA', ['INV101', 'INV103', 'INV102', 'INV104'], ['West', 'North', 'South', 'East'], ['800', '1,200', '1,600', '2,400']],
  ['descending', 'KeyD', ['INV104', 'INV102', 'INV103', 'INV101'], ['East', 'South', 'North', 'West'], ['2,400', '1,600', '1,200', '800']],
]) it(`sorts whole records ${variant} by revenue while retaining their identity`, () => {
  let state = start('sort-records', variant as string);
  state = enter(state, ['AltLeft', 'KeyA', 'KeyS']);
  expect(state.score).toBe(0);
  state = tap(state, key as string);
  expect(state.phase).toBe('success');
  expect(state.errors).toBe(0);
  const rows = state.prompt.sheet.afterRows!;
  expect(rows.map(row => row.label)).toEqual(invoices);
  expect(rows.map(row => row.after)).toEqual(regions);
  expect(rows.map(row => row.extraCells![0].after)).toEqual(revenues);
  expect(state.prompt.sheet.columnHeadings).toEqual(['B / REGION', 'C / REVENUE']);
});
