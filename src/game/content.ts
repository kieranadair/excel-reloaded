import { AUDIT_PROMPTS } from './audit-content';
import { WORKBOOK_PROMPTS } from './workbook-content';
import { PIVOT_PROMPTS } from './pivot-content';
import { withRunTheme } from './run-themes';
import { FINANCE_PROMPTS } from './finance-content';
import { FORMULA_PROMPTS } from './formula-content';
export { FORMULA_PROMPTS } from './formula-content';
import type { GamePrompt } from './types';

const margins = [
  { label: 'Q1 margin', before: '0.20', after: '20%' },
  { label: 'Q2 margin', before: '0.25', after: '25%' },
  { label: 'Q3 margin', before: '0.30', after: '30%' },
  { label: 'Q4 margin', before: '0.25', after: '25%' },
];

export const CHORD_PROMPTS: GamePrompt[] = [
  {
    kind: 'chord',
    id: 'percentage-format', family: 'percentage-format',
    title: 'PERCENTAGE FORMAT',
    instruction: 'Format the selected margins as percentages.',
    keys: [{ code: 'Control', label: 'Ctrl' }, { code: 'Shift', label: 'Shift' }, { code: 'Digit5', label: '5' }],
    basePoints: 10_000,
    deadlineMs: 5_000,
    sheet: { heading: 'FORECAST / MARGIN MODEL', formula: '=GrossProfit / Revenue', rows: margins, selection: [0, 1, 2, 3] },
    callout: 'MARGIN MAGIC!',
  },
  {
    kind: 'chord',
    id: 'currency-format', family: 'currency-format',
    title: 'CURRENCY FORMAT',
    instruction: 'Format the selected cash flows as currency.',
    keys: [{ code: 'Control', label: 'Ctrl' }, { code: 'Shift', label: 'Shift' }, { code: 'Digit4', label: '4' }],
    basePoints: 10_000,
    deadlineMs: 5_000,
    sheet: {
      heading: 'FORECAST / CASH FLOW', formula: '=OperatingCash - Capex',
      rows: [
        { label: 'Operating cash', before: '125000', after: '$125,000.00' },
        { label: 'Capital spend', before: '42000', after: '$42,000.00' },
        { label: 'Free cash flow', before: '83000', after: '$83,000.00' },
        { label: 'Opening cash', before: '180000', after: '$180,000.00' },
      ],
      selection: [0, 1, 2, 3],
    },
    callout: 'CASH BLAST!',
  },
  {
    kind: 'chord',
    id: 'number-format', family: 'number-format',
    title: 'NUMBER FORMAT',
    instruction: 'Make the selected revenue figures readable.',
    keys: [{ code: 'Control', label: 'Ctrl' }, { code: 'Shift', label: 'Shift' }, { code: 'Digit1', label: '1' }],
    basePoints: 10_000,
    deadlineMs: 5_000,
    sheet: {
      heading: 'FORECAST / REVENUE', formula: '=Units * Price',
      rows: [
        { label: 'Q1 revenue', before: '1250000', after: '1,250,000.00' },
        { label: 'Q2 revenue', before: '1425000', after: '1,425,000.00' },
        { label: 'Q3 revenue', before: '1560000', after: '1,560,000.00' },
        { label: 'Q4 revenue', before: '1680000', after: '1,680,000.00' },
      ],
      selection: [0, 1, 2, 3],
    },
    callout: 'MODEL BEHAVIOUR!',
  },
];

const autoFitSheet: GamePrompt['sheet'] = {
  heading: 'FORECAST / SCENARIO VALUES', formula: 'Selected column B · values unchanged',
  columnWidth: { before: 26, after: 48 }, selection: [0, 1, 2, 3],
  rows: [
    { label: 'Base case revenue', before: '########', after: '1,250,000.00' },
    { label: 'Upside revenue', before: '########', after: '1,425,000.00' },
    { label: 'Downside revenue', before: '########', after: '1,050,000.00' },
    { label: 'Opening balance', before: '########', after: '2,180,000.00' },
  ],
};

export const RIBBON_PROMPTS: GamePrompt[] = [{
  kind: 'ordered', id: 'autofit-column', family: 'autofit', title: 'AUTOFIT COLUMN WIDTH',
  instruction: 'Column B is selected. Press Alt → H → O → I to reveal its values.',
  keys: [{ code: 'Alt', label: 'Alt' }, { code: 'KeyH', label: 'H' }, { code: 'KeyO', label: 'O' }, { code: 'KeyI', label: 'I' }],
  basePoints: 25_000, deadlineMs: 10_000,
  sheet: autoFitSheet,
  fixtures: [autoFitSheet, {
    ...autoFitSheet, heading: 'FORECAST / VALUATION',
    rows: [
      { label: 'Enterprise value', before: '########', after: '8,750,000.00' },
      { label: 'Net debt', before: '########', after: '1,250,000.00' },
      { label: 'Equity value', before: '########', after: '7,500,000.00' },
      { label: 'Purchase price', before: '########', after: '7,250,000.00' },
    ],
  }],
  ribbon: { initialLabel: 'COLUMN B SELECTED · Alt: show KeyTips', tools: [{ label: 'Format ⌄', afterStep: 2 }, { label: 'AutoFit', afterStep: 3 }] },
  milestones: [
    { afterStep: 1, label: 'KEYTIPS · H: Home' },
    { afterStep: 2, label: 'HOME · O: Format' },
    { afterStep: 3, label: 'FORMAT · I: AutoFit Column Width' },
    { afterStep: 4, label: 'COLUMN B · WIDTH FITTED' },
  ],
  callout: 'ROOM TO GROW!',
}];

export const GAME_PROMPTS: GamePrompt[] = [...CHORD_PROMPTS, ...RIBBON_PROMPTS, ...FINANCE_PROMPTS, ...FORMULA_PROMPTS, ...AUDIT_PROMPTS, ...WORKBOOK_PROMPTS, ...PIVOT_PROMPTS].map(withRunTheme);
