import type { GamePrompt, SheetAppearance, SheetRow } from './types';
import { preparedFormula } from './prepared-formula';

function aggregatePrompt(name: 'AVERAGE' | 'MIN' | 'MAX', result: string): GamePrompt {
  const displayName = name === 'AVERAGE' ? 'Average' : name === 'MIN' ? 'Minimum' : 'Maximum';
  return preparedFormula({
    instruction: name === 'AVERAGE' ? 'Find the average quarterly margin to summarise overall profitability.'
      : name === 'MIN' ? 'Find the lowest quarterly margin to identify the weakest period.'
        : 'Find the highest quarterly margin to identify the strongest period.',
    id: `${name.toLowerCase()}-margin`, title: `${name} MARGIN`, basePoints: 60_000,
    sheet: {
      heading: `FORECAST / ${name} MARGIN`, formula: 'B6 · ready for your formula',
      successMessage: `${displayName} entered in B6 · take in the result.`, selection: [4],
      rows: [
        { label: 'Q1 margin', before: '20%', after: '20%' },
        { label: 'Q2 margin', before: '25%', after: '25%' },
        { label: 'Q3 margin', before: '30%', after: '30%' },
        { label: 'Q4 margin', before: '25%', after: '25%' },
        { label: `${displayName} margin`, before: '—', after: result },
      ],
    },
    callout: 'MODEL MASTER!',
  }, name, "(B2:B5)", { rows: [0, 1, 2, 3], columns: [0] });
}

function countifPrompt(): GamePrompt {
  return preparedFormula({
    instruction: 'Count quarters with negative cash flow to see how often the model runs short.',
    id: 'countif-negative', title: 'COUNT NEGATIVE CASH FLOWS',
    basePoints: 60_000,
    sheet: {
      heading: 'CASH FLOW / NEGATIVE PERIODS', formula: 'B6 · count the negative cash-flow periods', selection: [4],
      rows: [
        { label: 'Q1 cash flow', before: '-125', after: '-125' },
        { label: 'Q2 cash flow', before: '150', after: '150' },
        { label: 'Q3 cash flow', before: '-175', after: '-175' },
        { label: 'Q4 cash flow', before: '50', after: '50' },
        { label: 'Negative periods', before: '—', after: '2' },
      ],
      successMessage: 'COUNTIF confirmed in B6 · preset count shown.',
    },
    callout: 'CRITERIA CRUSH!',
  }, 'COUNTIF', "(B2:B5,\"<0\")", { rows: [0, 1, 2, 3], columns: [0] });
}

function sumifPrompt(): GamePrompt {
  const rows: SheetRow[] = [
    { label: 'Bond interest', before: 'Debt', after: 'Debt', extraCells: [{ before: '125', after: '125' }, { before: '—', after: '—' }] },
    { label: 'Dividend income', before: 'Equity', after: 'Equity', extraCells: [{ before: '250', after: '250' }, { before: '—', after: '—' }] },
    { label: 'Loan interest', before: 'Debt', after: 'Debt', extraCells: [{ before: '175', after: '175' }, { before: '—', after: '—' }] },
    { label: 'Debt income total', before: '—', after: '—', extraCells: [{ before: '—', after: '—' }, { before: '—', after: '300' }] },
  ];
  return preparedFormula({
    instruction: 'Add income from Debt investments only, excluding Equity income.',
    id: 'sumif-debt', title: 'SUM DEBT INCOME',
    basePoints: 60_000,
    sheet: {
      heading: 'INCOME / DEBT VS EQUITY', formula: 'D5 · sum income for the Debt category', selection: [3], rows,
      columnHeadings: ['B / CATEGORY', 'C / INCOME', 'D / TOTAL'],
      appearance: { before: { selectedColumns: [2] }, after: { selectedColumns: [2] } },
      successMessage: 'SUMIF confirmed in D5 · preset Debt total shown.',
    },
    callout: 'CRITERIA CRUSH!',
  }, 'SUMIF', "(B2:B4,\"Debt\",C2:C4)", { rows: [0, 1, 2], columns: [0, 1] });
}

function xlookupPrompt(): GamePrompt {
  const appearance: SheetAppearance = { selectedColumns: [1] };
  return preparedFormula({
    instruction: 'Find an investment code in the table and return its matching value.',
    id: 'xlookup-rate', title: 'LOOK UP INVESTMENT VALUE',
    basePoints: 60_000,
    sheet: {
      heading: 'VALUATION / INVESTMENT LOOKUP', formula: 'C6 · look up the investment code in B6', selection: [4],
      columnHeadings: ['B / CODE', 'C / VALUE'], appearance: { before: appearance, after: appearance },
      rows: [
        { label: 'Investment 1', before: 'ALFA', after: 'ALFA', extraCells: [{ before: '1,250', after: '1,250' }] },
        { label: 'Investment 2', before: 'BRAVO', after: 'BRAVO', extraCells: [{ before: '2,500', after: '2,500' }] },
        { label: 'Investment 3', before: 'CHARLIE', after: 'CHARLIE', extraCells: [{ before: '1,750', after: '1,750' }] },
        { label: 'Investment 4', before: 'DELTA', after: 'DELTA', extraCells: [{ before: '3,000', after: '3,000' }] },
        { label: 'Lookup investment', before: 'ALFA', after: 'ALFA', extraCells: [{ before: '—', after: '1,250' }] },
      ],
      successMessage: 'XLOOKUP confirmed in C6 · lookup cell stays relative; arrays fixed.',
    },
    callout: 'LOOKUP LAUNCH!',
  }, 'XLOOKUP', "(B6,$B$2:$B$5,$C$2:$C$5)", { rows: [0, 1, 2, 3], columns: [0, 1], cells: [{ row: 4, column: 0 }] });
}

export const FORMULA_PROMPTS: GamePrompt[] = [
  aggregatePrompt('AVERAGE', '25%'), aggregatePrompt('MIN', '20%'), aggregatePrompt('MAX', '30%'),
  sumifPrompt(), countifPrompt(), xlookupPrompt(),
];
