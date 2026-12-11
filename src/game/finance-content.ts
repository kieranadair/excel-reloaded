import { keyLabel } from './key-labels';
import type { GamePrompt, PromptInput, SheetAppearance, SheetRow } from './types';

type Sheet = GamePrompt['sheet'];
type Variant = NonNullable<GamePrompt['variants']>[number];


function key(code: string): PromptInput {
  return { code, label: keyLabel(code) };
}

function chordStep(codes: string[]): PromptInput {
  return { code: codes.join('-'), label: codes.map(code => key(code).label).join(' + '), chord: codes };
}

function sheet(heading: string, rows: SheetRow[], selection: number[], formula = 'Selected cells · follow the visible keys'): Sheet {
  return { heading, rows, selection, formula };
}

function appearanceSheet(base: Sheet, before: SheetAppearance, after: SheetAppearance, successMessage: string): Sheet {
  return { ...base, appearance: { before, after }, successMessage };
}

function chordPrompt(id: string, family: string, title: string, instruction: string, codes: string[], preparedSheet: Sheet): GamePrompt {
  return { id, family, title, instruction, kind: 'chord', keys: codes.map(key), basePoints: 10_000, deadlineMs: 5_000, sheet: preparedSheet, callout: 'MODEL MOMENTUM!' };
}

function orderedPrompt(id: string, family: string, title: string, instruction: string, keys: PromptInput[], preparedSheet: Sheet): GamePrompt {
  return { id, family, title, instruction, kind: 'ordered', keys, basePoints: 25_000, deadlineMs: 10_000, sheet: preparedSheet, callout: 'MODEL MOMENTUM!' };
}

function withVariants(prompt: GamePrompt, alternatives: Variant[]): GamePrompt {
  return {
    ...prompt,
    variants: [{ id: 'standard', difficulty: 1, instruction: prompt.instruction, keys: prompt.keys, sheet: prompt.sheet, deadlineMs: prompt.deadlineMs }, ...alternatives],
  };
}

const modelRows: SheetRow[] = [
  { label: 'Revenue', before: '1,250', after: '1,250' },
  { label: 'Operating costs', before: '750', after: '750' },
  { label: 'Operating profit', before: '500', after: '500' },
  { label: 'Cash flow', before: '420', after: '420' },
];
const model = sheet('FORECAST / OPERATING MODEL', modelRows, [2], '=B2-B3');

const bold = chordPrompt('bold', 'bold', 'BOLD SUBTOTAL', 'Make the selected operating-profit subtotal bold.', ['Control', 'KeyB'],
  appearanceSheet(model, { bold: false }, { bold: true }, 'Operating-profit subtotal emphasised.'));

const outline = chordPrompt('outline-border', 'outline-border', 'OUTLINE BORDER', 'Add an outside border to the selected summary range.', ['Control', 'Shift', 'Digit7'],
  appearanceSheet({ ...model, selection: [1, 2, 3] }, { outline: false }, { outline: true }, 'Outside border frames the selected summary.'));

const fillDownSheet = sheet('FORECAST / COPY FORMULAS DOWN', [
  { label: 'Q1 margin', before: '20%', after: '20%' },
  { label: 'Q2 margin', before: '—', after: '25%' },
  { label: 'Q3 margin', before: '—', after: '30%' },
  { label: 'Q4 margin', before: '—', after: '25%' },
], [0, 1, 2, 3], 'Top cell B2 contains =C2/D2');
fillDownSheet.frames = [{ afterStep: 2, formula: 'Filled down · =C3/D3 … =C5/D5', selection: [0, 1, 2, 3] }];
fillDownSheet.successMessage = 'Top formula copied down with relative references.';
const fillDown = withVariants(chordPrompt('fill-down', 'fill-down', 'FILL DOWN', 'B2:B5 is selected; B2 already contains the margin formula. Fill it down.', ['Control', 'KeyD'], fillDownSheet), [{
  id: 'longer-forecast', difficulty: 2, instruction: 'B2:B6 is selected. Fill the seeded forecast formula down through the final period.', keys: ['Control', 'KeyD'].map(key),
  sheet: { ...fillDownSheet, heading: 'FORECAST / FIVE-PERIOD FILL', rows: [...fillDownSheet.rows, { label: 'Q5 margin', before: '—', after: '28%' }], selection: [0, 1, 2, 3, 4], frames: [{ afterStep: 2, formula: 'Filled down · =C3/D3 … =C6/D6', selection: [0, 1, 2, 3, 4] }] },
}]);

const fillRightSheet: Sheet = {
  ...sheet('FORECAST / COPY FORMULA RIGHT', [
    { label: 'Units', before: '1,000', after: '1,000', extraCells: [{ before: '1,100', after: '1,100' }, { before: '1,210', after: '1,210' }] },
    { label: 'Price', before: '1.25', after: '1.25', extraCells: [{ before: '1.25', after: '1.25' }, { before: '1.25', after: '1.25' }] },
    { label: 'Revenue', before: '1,250', after: '1,250', extraCells: [{ before: '—', after: '1,375' }, { before: '—', after: '1,512.5' }] },
  ], [2], 'B4 contains =B2*B3 · selected B4:D4'),
  columnHeadings: ['B / FY25', 'C / FY26', 'D / FY27'],
  appearance: { before: { selectedColumns: [0, 1, 2], rangeAddress: 'B4:D4' }, after: { selectedColumns: [0, 1, 2], rangeAddress: 'B4:D4' } },
  frames: [{ afterStep: 2, formula: 'C4 =C2*C3 · D4 =D2*D3', selection: [2] }],
  successMessage: 'Leftmost formula copied across forecast periods.',
};
const fillRight = chordPrompt('fill-right', 'fill-right', 'FILL RIGHT', 'B4:D4 is selected; B4 contains the formula. Fill it right into C4 and D4.', ['Control', 'KeyR'], fillRightSheet);

const pasteOptions = {
  values: {
    code: 'KeyV',
    rows: [{ label: 'Copied source', before: '1,250', after: '1,250' }, { label: 'Destination', before: '—', after: '1,250' }],
    source: 'Copied B2 contains =1000+250; destination B3 selected',
    final: 'B3 is now the constant 1250',
  },
  formats: {
    code: 'KeyT',
    rows: [{ label: 'Copied format', before: '$1,250.00', after: '$1,250.00' }, { label: 'Destination', before: '830', after: '$830.00' }],
    source: 'Copied B2 is Currency; destination B3 has numeric value 830',
    final: 'B3 keeps value830 · Currency format copied',
  },
  formulas: {
    code: 'KeyF',
    rows: [{ label: 'Copied source', before: '1,250', after: '1,250' }, { label: 'Destination', before: '—', after: '1,250' }],
    source: 'Copied B2 formula =C2*D2; destination B3 selected',
    final: 'B3 now contains =C3*D3 · preset result1250',
  },
} satisfies Record<string, { code: string; rows: SheetRow[]; source: string; final: string }>;

function pastePrompt(option: keyof typeof pasteOptions): GamePrompt {
  const { code, rows, source, final } = pasteOptions[option];
  const selectedOption = option[0].toUpperCase() + option.slice(1);
  return {
    ...orderedPrompt(`paste-${option}`, 'paste-special', `PASTE ${option.toUpperCase()}`, `Alt → E → S opens Paste Special. Choose ${option}, then Enter to apply to B3.`,
      [key('Alt'), key('KeyE'), key('KeyS'), key(code), key('Enter')], {
        ...sheet(`MODEL / PASTE SPECIAL ${option.toUpperCase()}`, rows, [1], source),
        frames: [
          { afterStep: 3, formula: `Paste Special open · choose ${option}`, selection: [1] },
          { afterStep: 4, formula: `${option.toUpperCase()} selected · Enter confirms`, selection: [1] },
          { afterStep: 5, formula: final, selection: [1] },
        ],
        successMessage: `${selectedOption} pasted · destination shown.`,
      }),
    dialog: {
      afterStep: 3, untilStep: 5, title: 'Paste Special',
      options: ['All', 'Formulas', 'Values', 'Formats'], initialOption: 'All',
      selectedOption, selectionAfterStep: 4,
    },
  };
}

const edgeBase = { ...model, formula: 'Active B2 · contiguous data block', selection: [0], appearance: { before: { rangeAddress: 'B2' }, after: { rangeAddress: 'B5' } }, frames: [{ afterStep: 2, formula: 'Active cell moved to B5 · contiguous data edge', selection: [3] }] } satisfies Sheet;
const jumpEdge = withVariants(chordPrompt('jump-data-edge', 'jump-data-edge', 'JUMP TO DATA EDGE', 'B2 is active in a contiguous data block. Jump down to its last filled cell.', ['Control', 'ArrowDown'], edgeBase), [{
  id: 'up', difficulty: 1, instruction: 'B5 is active in a contiguous data block. Jump up to the first filled cell.', keys: ['Control', 'ArrowUp'].map(key),
  sheet: { ...model, formula: 'Active B5 · contiguous data block', selection: [3], appearance: { before: { rangeAddress: 'B5' }, after: { rangeAddress: 'B2' } }, frames: [{ afterStep: 2, formula: 'Active cell moved to B2 · contiguous data edge', selection: [0] }] },
}]);
const selectEdgeSheet: Sheet = { ...model, formula: 'Active B2 · extend through contiguous data', selection: [0], frames: [{ afterStep: 3, formula: 'Contiguous block B2:B5 selected', selection: [0, 1, 2, 3] }] };
const selectEdge = withVariants(chordPrompt('select-data-edge', 'select-data-edge', 'SELECT TO DATA EDGE', 'B2 is active. Extend the selection down through the contiguous block.', ['Control', 'Shift', 'ArrowDown'], selectEdgeSheet), [{
  id: 'up', difficulty: 1, instruction: 'B5 is active. Extend the selection up through the contiguous block.', keys: ['Control', 'Shift', 'ArrowUp'].map(key),
  sheet: { ...selectEdgeSheet, formula: 'Active B5 · extend through contiguous data', selection: [3] },
}]);

const selectRow = chordPrompt('select-row', 'select-structure', 'SELECT ENTIRE ROW', 'B4 is active. Select the whole operating-profit row.', ['Shift', 'Space'],
  appearanceSheet({ ...model, formula: 'B4 · operating-profit subtotal' }, { selectionMode: 'cells', rangeAddress: 'B4' }, { selectionMode: 'rows', rangeAddress: '4:4' }, 'Entire row4 selected.'));
const selectColumn = chordPrompt('select-column', 'select-structure', 'SELECT ENTIRE COLUMN', 'B4 is active. Select the entire value column.', ['Control', 'Space'],
  { ...appearanceSheet(model, { selectionMode: 'cells', rangeAddress: 'B4' }, { selectionMode: 'columns', rangeAddress: 'B:B' }, 'Entire columnB selected.'), frames: [{ afterStep: 2, formula: 'Entire columnB selected', selection: [0, 1, 2, 3] }] });

const accounting = orderedPrompt('accounting-format', 'accounting-format', 'ACCOUNTING FORMAT', 'Open the Accounting currency menu, then press Enter to apply the US-dollar default.', ['Alt', 'KeyH', 'KeyA', 'KeyN', 'Enter'].map(key), {
  ...sheet('FORECAST / ACCOUNTING FORMAT', [
    { label: 'Opening cash', before: '9999', after: '$ 9,999.00' },
    { label: 'Cash movement', before: '-42000', after: '$ (42,000.00)' },
    { label: 'Closing cash', before: '83000', after: '$ 83,000.00' },
  ], [0, 1, 2]),
  successMessage: 'US-dollar Accounting applied · currency confirmed with Enter.',
});
const freeze = orderedPrompt('freeze-panes', 'freeze-panes', 'FREEZE MODEL HEADERS', 'The sheet is unfrozen and B2 is active. Freeze row1 and columnA.', ['Alt', 'KeyW', 'KeyF', 'KeyF'].map(key),
  appearanceSheet({ ...model, selection: [0], formula: 'Active B2 · row1 and columnA will remain visible' }, { frozen: false }, { frozen: true }, 'Panes frozen above and left of B2.'));
const gridlines = orderedPrompt('toggle-gridlines', 'gridlines', 'HIDE GRIDLINES', 'Gridlines are currently visible. Turn off the worksheet gridlines.', ['Alt', 'KeyW', 'KeyV', 'KeyG'].map(key),
  appearanceSheet(model, { gridlines: true }, { gridlines: false }, 'Worksheet gridlines hidden; cell values unchanged.'));

const groupSheet = appearanceSheet({ ...model, selection: [1, 2] }, { grouped: false, selectionMode: 'rows', rangeAddress: '3:4' }, { grouped: true, selectionMode: 'rows', rangeAddress: '3:4' }, 'Rows3:4 grouped · outline bracket added; detail remains expanded.');
const group = chordPrompt('group-details', 'group-details', 'GROUP DETAIL ROWS', 'Entire rows3:4 are selected. Group the detail rows; keep the new group expanded.', ['Alt', 'Shift', 'ArrowRight'], groupSheet);
const ungroup = chordPrompt('ungroup-details', 'group-details', 'UNGROUP DETAIL ROWS', 'Entire grouped rows3:4 are selected. Remove their outline group.', ['Alt', 'Shift', 'ArrowLeft'],
  appearanceSheet({ ...model, selection: [1, 2] }, { grouped: true, selectionMode: 'rows', rangeAddress: '3:4' }, { grouped: false, selectionMode: 'rows', rangeAddress: '3:4' }, 'Outline group removed; detail values unchanged.'));

const tracePrecedents = orderedPrompt('trace-precedents', 'trace-references', 'TRACE PRECEDENTS', 'B4 contains =B2-B3. Draw arrows from its input cells to this formula.', ['Alt', 'KeyM', 'KeyP'].map(key),
  appearanceSheet(model, { rangeAddress: 'B4' }, { trace: 'precedents', traceRows: [0, 1], rangeAddress: 'B4' }, 'Arrows show B2/B3 feeding B4.'));
const traceDependents = orderedPrompt('trace-dependents', 'trace-references', 'TRACE DEPENDENTS', 'Revenue in B2 feeds operating profit in B4. Draw arrows to the formulas that use it.', ['Alt', 'KeyM', 'KeyD'].map(key),
  appearanceSheet({ ...model, selection: [0], formula: 'Active B2 · B4 contains =B2-B3' }, { rangeAddress: 'B2' }, { trace: 'dependents', traceRows: [2], rangeAddress: 'B2' }, 'Arrow shows B2 feeding B4.'));
const filter = chordPrompt('toggle-autofilter', 'autofilter', 'TURN ON AUTOFILTER', 'The plain table has headers and no filter arrows. Add filter dropdowns; do not apply a criterion.', ['Control', 'Shift', 'KeyL'],
  appearanceSheet({ ...model, selection: [0, 1, 2, 3] }, { filter: false }, { filter: true }, 'Header dropdowns added · no records filtered.'));

function structuralSheet(action: 'insert' | 'delete', axis: 'rows' | 'columns'): Sheet {
  const insertedRows: SheetRow[] = [modelRows[0], { label: 'New blank row', before: '—', after: '—' }, ...modelRows.slice(1)];
  const deletedRows = modelRows.filter((_, index) => index !== 1);
  if (axis === 'rows') return {
    ...model, selection: [1], formula: 'Entire row3 selected · neighbouring rows will shift',
    afterRows: action === 'insert' ? insertedRows : deletedRows,
    appearance: { before: { selectionMode: 'rows', rangeAddress: '3:3' }, after: { selectionMode: 'rows', rangeAddress: '3:3' } },
    successMessage: action === 'insert' ? 'Blank row inserted above row3 · existing rows shifted down.' : 'Selected row3 removed · later rows shifted up.',
  };
  return {
    ...sheet('FORECAST / STRUCTURAL COLUMN EDIT', [{ label: 'Revenue', before: '1,250', after: action === 'insert' ? '—' : '1,375', extraCells: [{ before: '1,375', after: action === 'insert' ? '1,250' : '1,512.5' }, { before: '1,512.5', after: action === 'insert' ? '1,375' : '—' }] }], [0], 'Whole columnB selected · neighbouring periods shift'),
    columnHeadings: ['B', 'C', 'D'],
    appearance: { before: { selectionMode: 'columns', selectedColumns: [0], rangeAddress: 'B:B' }, after: { selectionMode: 'columns', selectedColumns: [0], rangeAddress: 'B:B' } },
    successMessage: action === 'insert' ? 'Blank columnB inserted · old columns shifted right.' : 'ColumnB removed · later columns shifted left.',
  };
}
function structuralSelectionSheet(action: 'insert' | 'delete', axis: 'rows' | 'columns'): Sheet {
  const prepared = structuralSheet(action, axis);
  const actionHint = action === 'insert' ? 'Ctrl + Shift + = inserts before the selection' : 'Ctrl + − deletes the selection';
  const selectedAppearance = prepared.appearance!.before;
  return {
    ...prepared,
    formula: axis === 'rows' ? 'Start in B3 · select the entire row first' : 'Start in B2 · select the entire column first',
    appearance: {
      before: { selectionMode: 'cells', selectedColumns: [0] },
      after: selectedAppearance,
    },
    frames: [{
      afterStep: 1, formula: `${axis === 'rows' ? 'Entire row3 selected' : 'Entire columnB selected'} · ${actionHint}`,
      selection: prepared.selection, appearance: selectedAppearance,
    }],
  };
}
function singleInsert(axis: 'rows' | 'columns'): GamePrompt {
  const prepared = structuralSheet('insert', axis);
  const selectedOption = axis === 'rows' ? 'Entire row' : 'Entire column';
  const target = axis === 'rows' ? 'row3' : 'columnB';
  return {
    ...orderedPrompt('insert-structure', 'insert-structure', `INSERT ONE ${axis === 'rows' ? 'ROW' : 'COLUMN'}`,
      `Insert one blank ${axis === 'rows' ? 'row above row3' : 'column before columnB'} using the Insert dialog.`,
      [chordStep(['Control', 'Shift', 'Equal']), key(axis === 'rows' ? 'KeyR' : 'KeyC'), key('Enter')], {
        ...prepared,
        formula: `Start in ${axis === 'rows' ? 'B3' : 'B2'} · insert one ${axis === 'rows' ? 'row' : 'column'}`,
        appearance: { before: { selectionMode: 'cells', selectedColumns: [0] }, after: prepared.appearance!.after },
        frames: [
          { afterStep: 1, formula: 'Insert dialog open · choose the entire row or column', selection: prepared.selection },
          { afterStep: 2, formula: `${selectedOption} chosen · Enter inserts before ${target}`, selection: prepared.selection },
          { afterStep: 3, formula: prepared.successMessage!, selection: prepared.selection },
        ],
      }),
    dialog: { title: 'Insert', optionsLabel: 'Insert action', afterStep: 1, untilStep: 3,
      options: ['Shift cells right', 'Shift cells down', 'Entire row', 'Entire column'],
      initialOption: 'Shift cells down', selectedOption, selectionAfterStep: 2 },
  };
}
const columnInsertion = singleInsert('columns');
const insertStructure = withVariants(singleInsert('rows'), [{
  id: 'column', difficulty: 2, title: columnInsertion.title, instruction: columnInsertion.instruction, keys: columnInsertion.keys,
  sheet: columnInsertion.sheet, dialog: columnInsertion.dialog,
}]);
function multipleInsert(axis: 'rows' | 'columns'): GamePrompt {
  const rows = axis === 'rows';
  const selected: SheetAppearance = rows
    ? { selectionMode: 'rows', rangeAddress: '3:3' }
    : { selectionMode: 'columns', selectedColumns: [0], rangeAddress: 'B:B' };
  const base = structuralSheet('insert', axis);
  const firstRows = rows ? base.afterRows! : base.rows.map(row => ({
    ...row, before: '—', after: '—',
    extraCells: [{ before: row.before, after: row.before }, { before: row.extraCells![0].before, after: row.extraCells![0].before }],
  }));
  const finalRows = rows
    ? [modelRows[0], { label: 'New blank row', before: '—', after: '—' }, ...firstRows.slice(1)]
    : firstRows.map(row => ({ ...row, extraCells: [{ before: '—', after: '—' }, row.extraCells![0]] }));
  return orderedPrompt('insert-many-rows', 'insert-structure', `INSERT TWO ${rows ? 'ROWS' : 'COLUMNS'}`,
    `Select ${rows ? 'row3' : 'columnB'}, then press Ctrl + Shift + = twice to insert two blank ${axis}.`,
    [chordStep([rows ? 'Shift' : 'Control', 'Space']), chordStep(['Control', 'Shift', 'Equal']), chordStep(['Control', 'Shift', 'Equal'])], {
      ...base, formula: `Start in ${rows ? 'B3' : 'B2'} · select one ${rows ? 'row' : 'column'}`,
      appearance: { before: { selectionMode: 'cells', selectedColumns: [0] }, after: selected },
      afterRows: finalRows,
      frames: [
        { afterStep: 1, formula: `One ${rows ? 'row' : 'column'} selected · insert twice`, selection: base.selection, appearance: selected },
        { afterStep: 2, formula: `First blank ${rows ? 'row' : 'column'} inserted · insert once more`, selection: base.selection, appearance: selected, rows: firstRows },
        { afterStep: 3, formula: `Two blank ${axis} inserted in succession`, selection: base.selection, appearance: selected, rows: finalRows },
      ],
      successMessage: `Two blank ${axis} inserted · existing ${axis} shifted ${rows ? 'down' : 'right'}.`,
    });
}
const multipleColumns = multipleInsert('columns');
const insertManyRows = withVariants(multipleInsert('rows'), [{
  id: 'column', difficulty: 1, title: multipleColumns.title, instruction: multipleColumns.instruction,
  keys: multipleColumns.keys, sheet: multipleColumns.sheet,
}]);
const rowDeletionKeys = [chordStep(['Shift', 'Space']), chordStep(['Control', 'Minus'])];
const deleteStructure = withVariants(orderedPrompt('delete-structure', 'delete-structure', 'SELECT & DELETE ROW / COLUMN', 'Select row3 with Shift + Space, then delete it with Ctrl + −.', rowDeletionKeys, structuralSelectionSheet('delete', 'rows')), [{
  id: 'column', difficulty: 2, instruction: 'Select columnB with Ctrl + Space, then delete it with Ctrl + −.',
  keys: [chordStep(['Control', 'Space']), chordStep(['Control', 'Minus'])], sheet: structuralSelectionSheet('delete', 'columns'),
}]);

const anchorSheet: Sheet = {
  ...sheet('MODEL / REFERENCE EDIT MODE', modelRows, [0], '=B2*10% · B2 is selected inside the formula editor'),
  successMessage: 'Reference cycle completed · B2 is relative again.',
  frames: [
    { afterStep: 1, formula: '=$B$2*10% · absolute row and column', selection: [0] },
    { afterStep: 2, formula: '=B$2*10% · fixed row, relative column', selection: [0] },
    { afterStep: 3, formula: '=$B2*10% · fixed column, relative row', selection: [0] },
    { afterStep: 4, formula: '=B2*10% · relative row and column', selection: [0] },
    { afterStep: 5, formula: '=B2*10%', selection: [0] },
  ],
};
const referenceCycle = withVariants(orderedPrompt('reference-cycle', 'reference-cycle', 'CYCLE REFERENCE MODES', 'In formula edit mode, B2 is selected. Tap F4 four times to cycle all modes back to relative, then Enter.', ['F4', 'F4', 'F4', 'F4', 'Enter'].map(key), anchorSheet), [{
  id: 'fixed-row', difficulty: 2, instruction: 'In formula edit mode, B2 is selected. Cycle twice to fix row2 only, then Enter.', keys: ['F4', 'F4', 'Enter'].map(key),
  sheet: { ...anchorSheet, frames: [anchorSheet.frames![0], anchorSheet.frames![1], { afterStep: 3, formula: '=B$2*10%', selection: [0] }], successMessage: 'Row2 anchored; the column remains relative.' },
}, {
  id: 'fixed-column', difficulty: 3, instruction: 'In formula edit mode, B2 is selected. Cycle three times to fix columnB only, then Enter.', keys: ['F4', 'F4', 'F4', 'Enter'].map(key),
  sheet: { ...anchorSheet, frames: [...anchorSheet.frames!.slice(0, 3), { afterStep: 4, formula: '=$B2*10%', selection: [0] }], successMessage: 'ColumnB anchored; the row remains relative.' }, deadlineMs: 12_000,
}]);

const autosum = orderedPrompt('autosum', 'autosum', 'AUTOSUM CASH FLOWS', 'B6 is empty below contiguous cash flows. Insert the suggested SUM range with Alt + =, then Enter.', [chordStep(['Alt', 'Equal']), key('Enter')], {
  ...sheet('FORECAST / CASH TOTAL', [
    { label: 'Q1 cash', before: '125', after: '125' }, { label: 'Q2 cash', before: '150', after: '150' },
    { label: 'Q3 cash', before: '175', after: '175' }, { label: 'Q4 cash', before: '150', after: '150' },
    { label: 'Total cash', before: '—', after: '600' },
  ], [4], 'B6 · empty total cell'),
  frames: [{ afterStep: 1, formula: '=SUM(B2:B5) · Enter confirms', selection: [0, 1, 2, 3] }, { afterStep: 2, formula: '=SUM(B2:B5)', selection: [4] }],
  successMessage: 'Suggested SUM confirmed · preset total600 shown in B6.',
});

const tabs = ['ASSUMPTIONS', 'FORECAST', 'VALUATION'];
const nextSheet = { ...model, tabs, appearance: { before: { activeTab: 'FORECAST' }, after: { activeTab: 'VALUATION' } }, heading: 'MODEL / WORKSHEET NAVIGATION', formula: 'FORECAST · Revenue', frames: [{ afterStep: 2, formula: 'VALUATION · Enterprise value', selection: [0] }], afterRows: [{ label: 'Enterprise value', before: '8,750', after: '8,750' }, { label: 'Net debt', before: '1,250', after: '1,250' }, { label: 'Equity value', before: '7,500', after: '7,500' }], selection: [0] } satisfies Sheet;
const worksheetNavigation = withVariants(chordPrompt('worksheet-navigation', 'worksheet-navigation', 'CHANGE WORKSHEET', 'FORECAST is active. Move one tab right to VALUATION.', ['Control', 'PageDown'], nextSheet), [{
  id: 'previous', difficulty: 1, instruction: 'FORECAST is active. Move one tab left to ASSUMPTIONS.', keys: ['Control', 'PageUp'].map(key),
  sheet: { ...nextSheet, frames: [{ afterStep: 2, formula: 'ASSUMPTIONS · Growth rate', selection: [0] }], appearance: { before: { activeTab: 'FORECAST' }, after: { activeTab: 'ASSUMPTIONS' } }, afterRows: [{ label: 'Growth rate', before: '10%', after: '10%' }, { label: 'Tax rate', before: '25%', after: '25%' }, { label: 'Discount rate', before: '12%', after: '12%' }] },
}]);

function ribbonCues(prompt: GamePrompt, tool: string, labels: string[]): GamePrompt {
  return {
    ...prompt,
    ribbon: { initialLabel: 'Alt: show ribbon KeyTips', tools: [{ label: tool, afterStep: prompt.keys.length - 1 }] },
    milestones: labels.map((label, index) => ({ afterStep: index + 1, label })),
  };
}

export const FINANCE_PROMPTS: GamePrompt[] = [
  bold, outline, fillDown, fillRight,
  pastePrompt('values'), pastePrompt('formats'), pastePrompt('formulas'),
  jumpEdge, selectEdge, selectRow, selectColumn,
  { ...ribbonCues(accounting, 'Accounting', ['KEYTIPS · H: Home', 'HOME · A: Accounting', 'ACCOUNTING · N: Currency menu', 'CURRENCY MENU · Enter: US dollars', 'US-DOLLAR ACCOUNTING APPLIED']), ribbon: { initialLabel: 'Alt: show ribbon KeyTips', tools: [{ label: 'Accounting ⌄', afterStep: 3 }], menu: { afterStep: 4, untilStep: 5, label: 'Accounting currency', options: ['$ English (United States)', '$ English (Australia)', '£ English (United Kingdom)', '€ Euro', 'Other formats…'], selectedIndex: 0 } } },
  ribbonCues(freeze, 'Freeze panes', ['KEYTIPS · W: View', 'VIEW · F: Freeze Panes', 'FREEZE PANES · F: Freeze Panes', 'PANES FROZEN']),
  ribbonCues(gridlines, 'Gridlines', ['KEYTIPS · W: View', 'VIEW · V: Show', 'SHOW · G: Gridlines', 'GRIDLINES HIDDEN']),
  group, ungroup,
  ribbonCues(tracePrecedents, 'Trace precedents', ['KEYTIPS · M: Formulas', 'FORMULAS · P: Trace Precedents', 'PRECEDENT ARROWS DRAWN']),
  ribbonCues(traceDependents, 'Trace dependents', ['KEYTIPS · M: Formulas', 'FORMULAS · D: Trace Dependents', 'DEPENDENT ARROWS DRAWN']),
  filter,
  insertStructure, insertManyRows, deleteStructure, referenceCycle, autosum, worksheetNavigation,
];
