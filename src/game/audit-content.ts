import { keyLabel } from './key-labels';
import type { GamePrompt, PromptInput, SheetAppearance, SheetRow } from './types';

function key(code: string): PromptInput {
  return { code, label: keyLabel(code) };
}

function chord(codes: string[]): PromptInput {
  return { code: codes.join('-'), label: codes.map(keyLabel).join(' + '), chord: codes };
}

const modelRows: SheetRow[] = [
  { label: 'Revenue', before: '1,250', after: '1,250', extraCells: [{ before: '1,400', after: '1,400' }] },
  { label: 'Costs', before: '750', after: '750', extraCells: [{ before: '840', after: '840' }] },
  { label: 'Profit', before: '500', after: '500', extraCells: [{ before: '560', after: '560' }] },
  { label: 'Growth', before: '12%', after: '12%', extraCells: [{ before: '12%', after: '12%' }] },
];

const formulaRows: SheetRow[] = [
  modelRows[0], modelRows[1],
  { label: 'Profit', before: '=B2-B3', after: '=B2-B3', extraCells: [{ before: '=C2-C3', after: '=C2-C3' }] },
  { label: 'Growth', before: '12%', after: '12%', extraCells: [{ before: '=C2/B2-1', after: '=C2/B2-1' }] },
];

const modelSheet: GamePrompt['sheet'] = {
  heading: 'AUDIT / INPUTS AND CALCULATIONS', formula: 'B4 contains =B2-B3',
  rows: modelRows, selection: [2], columnHeadings: ['B / FY25', 'C / FY26'],
};

function orderedPrompt(id: string, title: string, instruction: string, keys: PromptInput[], sheet: GamePrompt['sheet']): GamePrompt {
  return { id, family: 'audit-model', title, instruction, kind: 'ordered', keys, sheet, basePoints: 25_000, deadlineMs: 10_000, callout: 'AUDIT OVERDRIVE!' };
}

function chordPrompt(id: string, title: string, instruction: string, codes: string[], sheet: GamePrompt['sheet']): GamePrompt {
  return { id, family: 'audit-model', title, instruction, kind: 'chord', keys: codes.map(key), sheet, basePoints: 10_000, deadlineMs: 5_000, callout: 'AUDIT OVERDRIVE!' };
}

const editFormula = orderedPrompt('edit-formula', 'INSPECT THE PROFIT FORMULA',
  'Enter edit mode to inspect the selected profit calculation, then confirm it unchanged.',
  [key('F2'), key('Enter')], {
    ...modelSheet,
    appearance: { before: { editing: false }, after: { editing: false } },
    frames: [
      { afterStep: 1, formula: '=B2-B3', selection: [2], appearance: { editing: true } },
      { afterStep: 2, formula: '=B2-B3', selection: [2], appearance: { editing: false } },
    ],
    successMessage: 'Profit formula inspected and confirmed · value remains 500.',
  });

const visibleCells: SheetAppearance['selectedCells'] = [
  { row: 0, column: 0 }, { row: 0, column: 1 },
  { row: 2, column: 0 }, { row: 2, column: 1 },
  { row: 3, column: 0 }, { row: 3, column: 1 },
];
const selectVisibleCells = chordPrompt('select-visible-cells', 'SELECT VISIBLE CELLS',
  'The table is filtered. Keep only visible cells selected before copying the displayed records.',
  ['Alt', 'Semicolon'], {
    heading: 'AUDIT / FILTERED RECORDS', formula: 'B2:C5 selected · row3 is filtered out',
    rows: [
      { label: 'North', before: '1,200', after: '1,200', extraCells: [{ before: 'Approved', after: 'Approved' }] },
      { label: 'South', before: '900', after: '900', extraCells: [{ before: 'Pending', after: 'Pending' }] },
      { label: 'East', before: '800', after: '800', extraCells: [{ before: 'Approved', after: 'Approved' }] },
      { label: 'West', before: '500', after: '500', extraCells: [{ before: 'Approved', after: 'Approved' }] },
    ], columnHeadings: ['B / REVENUE', 'C / STATUS'], selection: [0, 1, 2, 3],
    appearance: {
      before: { filter: true, hiddenRows: [1], selectedColumns: [0, 1], rangeAddress: 'B2:C5' },
      after: { filter: true, hiddenRows: [1], selectedCells: visibleCells, rangeAddress: 'B2:C2, B4:C5' },
    }, successMessage: 'Visible records selected · filtered South record excluded.',
  });

const constantCells = [
  { row: 0, column: 0 }, { row: 0, column: 1 },
  { row: 1, column: 0 }, { row: 1, column: 1 }, { row: 3, column: 0 },
];
const formulaCells = [
  { row: 2, column: 0 }, { row: 2, column: 1 }, { row: 3, column: 1 },
];

function specialSelection(option: 'Constants' | 'Formulas'): GamePrompt {
  const constants = option === 'Constants';
  const selectedCells = constants ? constantCells : formulaCells;
  return {
    ...orderedPrompt(constants ? 'select-constants' : 'select-formulas', `SELECT ${option.toUpperCase()}`,
      constants ? 'Select hard-coded inputs in B2:C5, leaving calculated values out.' : 'Select calculated cells in B2:C5, leaving hard-coded inputs out.',
      [key('F5'), chord(['Alt', 'KeyS']), key(constants ? 'KeyO' : 'KeyF'), key('Enter')], {
        ...modelSheet, formula: 'B2:C5 selected · inputs and formulas are mixed', selection: [0, 1, 2, 3],
        appearance: {
          before: { selectedColumns: [0, 1], rangeAddress: 'B2:C5' },
          after: { selectedCells, rangeAddress: constants ? 'B2:C3, B5' : 'B4:C4, C5' },
        },
        frames: [
          { afterStep: 1, formula: 'Go To dialog open · choose Special', selection: [0, 1, 2, 3] },
          { afterStep: 2, formula: 'Go To Special · choose the cell type', selection: [0, 1, 2, 3] },
          { afterStep: 3, formula: `${option} chosen · confirm the selection`, selection: [0, 1, 2, 3] },
          { afterStep: 4, formula: constants ? 'Hard-coded inputs selected · calculated cells excluded' : 'Calculated cells selected · hard-coded inputs excluded', selection: constants ? [0, 1, 3] : [2, 3], appearance: { selectedCells, rangeAddress: constants ? 'B2:C3, B5' : 'B4:C4, C5' } },
        ], successMessage: constants ? 'Five constant cells selected · three formulas excluded.' : 'Three formula cells selected · five constants excluded.',
      }),
    dialog: {
      title: 'Go To Special', optionsLabel: 'Cell type', afterStep: 2, untilStep: 4,
      options: ['Notes', 'Constants', 'Formulas', 'Blanks', 'Current region', 'Visible cells only'],
      initialOption: 'Notes', selectedOption: option, selectionAfterStep: 3,
    },
  };
}

const showFormulas = chordPrompt('show-formulas', 'SHOW THE FORMULAS',
  'Display the model’s calculations instead of their results to inspect how profit and growth are built.',
  ['Control', 'Backquote'], {
    ...modelSheet, formula: 'Formula view is off · results are displayed',
    afterRows: formulaRows,
    successMessage: 'Formula view enabled · calculations shown; literal inputs stay unchanged.',
  });

const removeTraceArrows = orderedPrompt('remove-trace-arrows', 'REMOVE TRACING ARROWS',
  'Clear the precedent arrows after checking which inputs feed the profit formula.',
  ['Alt', 'KeyM', 'KeyA', 'KeyA'].map(key), {
    ...modelSheet,
    formula: '=B2-B3 · precedent arrows are visible',
    appearance: { before: { trace: 'precedents', traceRows: [0, 1] }, after: { traceRows: [] } },
    successMessage: 'Tracing arrows cleared · every input and calculation remains unchanged.',
  });

export const AUDIT_PROMPTS: GamePrompt[] = [editFormula, showFormulas, selectVisibleCells, specialSelection('Constants'), specialSelection('Formulas'), removeTraceArrows];
