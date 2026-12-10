import type { ChordPrompt } from './types';

const margins = [
  { label: 'Q1 margin', before: '0.20', after: '20%' },
  { label: 'Q2 margin', before: '0.25', after: '25%' },
  { label: 'Q3 margin', before: '0.30', after: '30%' },
  { label: 'Q4 margin', before: '0.25', after: '25%' },
];

export const CHORD_PROMPTS: ChordPrompt[] = [
  {
    id: 'percentage-format',
    title: 'PERCENTAGE FORMAT',
    instruction: 'Format the selected margins as percentages.',
    keys: [{ code: 'Control', label: 'Ctrl' }, { code: 'Shift', label: 'Shift' }, { code: 'Digit5', label: '5' }],
    basePoints: 10_000,
    deadlineMs: 5_000,
    sheet: { heading: 'FORECAST / MARGIN MODEL', formula: '=GrossProfit / Revenue', rows: margins, selection: [0, 1, 2, 3] },
    callout: 'MARGIN MAGIC!',
  },
  {
    id: 'currency-format',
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
    id: 'number-format',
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
