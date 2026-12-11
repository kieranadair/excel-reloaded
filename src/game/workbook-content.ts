import { keyLabel } from './key-labels';
import type { GamePrompt, PromptInput, SheetRow } from './types';

const key = (code: string): PromptInput => ({ code, label: keyLabel(code) });
const textKey = (letter: string): PromptInput => ({ code: `Key${letter}`, label: letter, character: letter });
const forecastRows: SheetRow[] = [
  { label: 'Revenue', before: '1,250', after: '1,250' },
  { label: 'Operating costs', before: '750', after: '750' },
  { label: 'Operating profit', before: '500', after: '500' },
];
const renameWorksheet: GamePrompt = {
  id: 'rename-worksheet', family: 'worksheet-management', title: 'RENAME WORKSHEET TO DATA',
  instruction: 'Rename the active FORECAST worksheet to DATA so its purpose is clear.',
  kind: 'ordered', basePoints: 25_000, deadlineMs: 10_000,
  keys: [...['Alt', 'KeyH', 'KeyO', 'KeyR'].map(key), ...[...'DATA'].map(textKey), key('Enter')],
  sheet: {
    heading: 'WORKBOOK / NAME THE SHEET', formula: 'FORECAST is active · rename it DATA',
    rows: forecastRows, selection: [0], tabs: ['FORECAST', 'VALUATION'], afterTabs: ['DATA', 'VALUATION'],
    appearance: { before: { activeTab: 'FORECAST' }, after: { activeTab: 'DATA' } },
    frames: [
      { afterStep: 4, formula: 'Worksheet name selected · type DATA', selection: [0] },
      ...[...'DATA'].map((_, index) => ({ afterStep: index + 5, formula: `Worksheet name: ${'DATA'.slice(0, index + 1)}`, selection: [0] })),
      { afterStep: 9, formula: 'DATA · worksheet renamed', selection: [0] },
    ],
    successMessage: 'FORECAST renamed DATA · worksheet contents unchanged.',
  },
  ribbon: { initialLabel: 'Alt: show ribbon KeyTips', tools: [{ label: 'Format ⌄', afterStep: 3 }, { label: 'Rename Sheet', afterStep: 4 }] },
  milestones: [{ afterStep: 1, label: 'KEYTIPS · H: Home' }, { afterStep: 2, label: 'HOME · O: Format' }, { afterStep: 3, label: 'FORMAT · R: Rename Sheet' }],
  callout: 'MODEL MOMENTUM!',
};

const insertWorksheet: GamePrompt = {
  id: 'insert-worksheet', family: 'worksheet-management', title: 'INSERT WORKSHEET',
  instruction: 'Insert a blank worksheet before the active FORECAST tab for a new supporting schedule.',
  kind: 'chord', basePoints: 10_000, deadlineMs: 5_000, keys: ['Shift', 'F11'].map(key),
  sheet: {
    heading: 'WORKBOOK / NEW SUPPORTING SCHEDULE', formula: 'FORECAST is active · insert a worksheet before it',
    rows: forecastRows, afterRows: forecastRows.map((_, index) => ({ label: String(index + 2), before: '—', after: '—' })),
    selection: [0], tabs: ['FORECAST', 'VALUATION'], afterTabs: ['Sheet2', 'FORECAST', 'VALUATION'],
    appearance: { before: { activeTab: 'FORECAST' }, after: { activeTab: 'Sheet2', rangeAddress: 'A1' } },
    frames: [{ afterStep: 2, formula: 'Sheet2 · blank worksheet inserted', selection: [0] }],
    successMessage: 'Sheet2 inserted before FORECAST and made active.',
  }, callout: 'MODEL MOMENTUM!',
};

function decimalPlaces(increase: boolean): GamePrompt {
  const before = increase ? '12.3%' : '12.35%';
  const after = increase ? '12.35%' : '12.3%';
  return {
    id: 'decimal-places', family: 'decimal-places', title: `${increase ? 'INCREASE' : 'DECREASE'} DECIMAL PLACES`,
    instruction: `${increase ? 'Show one more' : 'Show one fewer'} decimal place in the margin. Change its presentation without changing the underlying value.`,
    kind: 'ordered', basePoints: 25_000, deadlineMs: 10_000,
    keys: ['Alt', 'KeyH', increase ? 'Digit0' : 'Digit9'].map(key),
    sheet: {
      heading: 'MODEL / MARGIN PRECISION', formula: 'Stored margin: 12.345% · only the display format changes', selection: [0],
      rows: [{ label: 'Operating margin', before, after }],
      frames: [{ afterStep: 3, formula: `Stored margin: 12.345% · displayed as ${after}`, selection: [0] }],
      successMessage: `Margin now displays ${after} · underlying 12.345% is unchanged.`,
    },
    ribbon: { initialLabel: 'Alt: show ribbon KeyTips', tools: [{ label: 'Decimal precision', afterStep: 2 }] },
    milestones: [{ afterStep: 1, label: 'KEYTIPS · H: Home' }, { afterStep: 2, label: 'HOME · 0: Increase / 9: Decrease Decimal' }],
    callout: 'MODEL MOMENTUM!',
  };
}
const increasedDecimals = decimalPlaces(true);
const decreasedDecimals = decimalPlaces(false);
const changeDecimals: GamePrompt = {
  ...increasedDecimals,
  variants: [increasedDecimals, decreasedDecimals].map((prompt, index) => ({
    id: index === 0 ? 'increase' : 'decrease', difficulty: 1,
    title: prompt.title, instruction: prompt.instruction, keys: prompt.keys, sheet: prompt.sheet,
  })),
};

const invoiceRows: SheetRow[] = [
  { label: 'INV103', before: 'North', after: 'North', extraCells: [{ before: '1,200', after: '1,200' }] },
  { label: 'INV101', before: 'West', after: 'West', extraCells: [{ before: '800', after: '800' }] },
  { label: 'INV104', before: 'East', after: 'East', extraCells: [{ before: '2,400', after: '2,400' }] },
  { label: 'INV102', before: 'South', after: 'South', extraCells: [{ before: '1,600', after: '1,600' }] },
];
function recordSort(ascending: boolean): GamePrompt {
  const afterRows = (ascending ? [1, 0, 3, 2] : [2, 3, 0, 1]).map(index => invoiceRows[index]);
  return {
    id: 'sort-records', family: 'sort-records', title: `SORT REVENUE ${ascending ? 'LOW TO HIGH' : 'HIGH TO LOW'}`,
    instruction: `Revenue cell C2 is active. Sort the contiguous invoice table by revenue, ${ascending ? 'smallest to largest' : 'largest to smallest'}, keeping every invoice and region together.`,
    kind: 'ordered', basePoints: 25_000, deadlineMs: 10_000,
    keys: ['Alt', 'KeyA', 'KeyS', ascending ? 'KeyA' : 'KeyD'].map(key),
    sheet: {
      heading: 'INVOICES / REVENUE SORT', formula: 'C2 · sort by revenue; the table includes every invoice and region',
      rows: invoiceRows, afterRows, columnHeadings: ['B / REGION', 'C / REVENUE'], selection: [0],
      appearance: { before: { selectedColumns: [1], rangeAddress: 'C2' }, after: { selectedColumns: [0, 1], rangeAddress: 'A2:C5' } },
      frames: [{ afterStep: 4, formula: `Revenue sorted ${ascending ? 'ascending' : 'descending'} · entire records moved together`, selection: [0, 1, 2, 3] }],
      successMessage: 'Invoices sorted by revenue · region and invoice identifiers stay attached; headers unchanged.',
    },
    ribbon: { initialLabel: 'Alt: show ribbon KeyTips', tools: [{ label: 'Sort & Filter', afterStep: 2 }, { label: 'Sort ascending / descending', afterStep: 3 }] },
    milestones: [{ afterStep: 1, label: 'KEYTIPS · A: Data' }, { afterStep: 2, label: 'DATA · S: Sort options' }, { afterStep: 3, label: 'SORT · A: Ascending / D: Descending' }],
    callout: 'MODEL MOMENTUM!',
  };
}
const ascendingSort = recordSort(true);
const descendingSort = recordSort(false);
const sortRecords: GamePrompt = {
  ...ascendingSort,
  variants: [ascendingSort, descendingSort].map((prompt, index) => ({
    id: index === 0 ? 'ascending' : 'descending', difficulty: 1,
    title: prompt.title, instruction: prompt.instruction, keys: prompt.keys, sheet: prompt.sheet,
  })),
};

export const WORKBOOK_PROMPTS: GamePrompt[] = [renameWorksheet, insertWorksheet, changeDecimals, sortRecords];
