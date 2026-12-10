import type { GamePrompt, PromptInput, SheetAppearance, SheetRow } from './types';

type SheetFrame = NonNullable<GamePrompt['sheet']['frames']>[number];

const characterCodes: Record<string, string> = {
  '=': 'Equal', '(': 'Digit9', ')': 'Digit0', ',': 'Comma', '"': 'Quote', '<': 'Comma', '>': 'Period',
};

function characterInput(character: string): PromptInput {
  return {
    code: characterCodes[character] ?? (/\d/.test(character) ? `Digit${character}` : `Key${character.toUpperCase()}`),
    label: character,
    character,
  };
}

function actionInput(code: string, label: string, chord?: string[]): PromptInput {
  return { code, label, ...(chord ? { chord } : {}) };
}

function authoredWorkflow(initialSelection: number[], initialColumns = [0]) {
  const keys: PromptInput[] = [];
  const frames: SheetFrame[] = [];
  let formula = '';
  let selection = initialSelection;
  let selectedColumns = initialColumns;

  function addFrame(input: PromptInput) {
    keys.push(input);
    frames.push({ afterStep: keys.length, formula, selection, appearance: { selectedColumns } });
  }

  return {
    keys,
    frames,
    type(value: string, nextSelection = selection, nextColumns = selectedColumns) {
      selection = nextSelection;
      selectedColumns = nextColumns;
      for (const character of value) {
        formula += character;
        addFrame(characterInput(character));
      }
    },
    action(input: PromptInput, nextFormula: string, nextSelection: number[], nextColumns = selectedColumns) {
      formula = nextFormula;
      selection = nextSelection;
      selectedColumns = nextColumns;
      addFrame(input);
    },
  };
}

const up = () => actionInput('ArrowUp', '↑');
const left = () => actionInput('ArrowLeft', '←');
const extendUp = () => actionInput('extend-up', 'Shift + ↑', ['Shift', 'ArrowUp']);
const confirm = () => actionInput('Enter', 'Enter');
const anchor = () => actionInput('F4', 'F4');

function aggregatePrompt(name: 'AVERAGE' | 'MIN' | 'MAX', result: string): GamePrompt {
  const prefix = `=${name}(`;
  const characters = [...prefix].map(characterInput);
  const displayName = name === 'AVERAGE' ? 'Average' : name === 'MIN' ? 'Minimum' : 'Maximum';
  return {
    kind: 'formula', id: `${name.toLowerCase()}-margin`, title: `${name} MARGIN`,
    instruction: name === 'AVERAGE'
      ? 'Start in B6. Type the formula, select the margins with ↑ then Ctrl + Shift + ↑, close it and press Enter.'
      : `Start in B6. Type ${prefix}, select the margin range with ↑ then Ctrl + Shift + ↑, close it and press Enter.`,
    keys: [...characters, up(), actionInput('select-margins', 'Ctrl + Shift + ↑', ['Control', 'Shift', 'ArrowUp']), characterInput(')'), confirm()],
    basePoints: 60_000, deadlineMs: 30_000,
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
      frames: [
        ...characters.map((_, index) => ({ afterStep: index + 1, formula: prefix.slice(0, index + 1), selection: [4] })),
        { afterStep: characters.length + 1, formula: `${prefix}B5`, selection: [3] },
        { afterStep: characters.length + 2, formula: `${prefix}B2:B5`, selection: [0, 1, 2, 3] },
        { afterStep: characters.length + 3, formula: `${prefix}B2:B5)`, selection: [0, 1, 2, 3] },
        { afterStep: characters.length + 4, formula: `${prefix}B2:B5)`, selection: [4] },
      ],
    },
    callout: 'MODEL MASTER!',
  };
}

function countifPrompt(): GamePrompt {
  const workflow = authoredWorkflow([4]);
  workflow.type('=COUNTIF(');
  workflow.action(up(), '=COUNTIF(B5', [3]);
  workflow.action(extendUp(), '=COUNTIF(B4:B5', [2, 3]);
  workflow.action(extendUp(), '=COUNTIF(B3:B5', [1, 2, 3]);
  workflow.action(extendUp(), '=COUNTIF(B2:B5', [0, 1, 2, 3]);
  workflow.type(',"<0")');
  workflow.action(confirm(), '=COUNTIF(B2:B5,"<0")', [4]);
  return {
    kind: 'formula', id: 'countif-negative', title: 'COUNT NEGATIVE CASH FLOWS',
    instruction: 'In B6, count negative cash flows. Select B2:B5 with ↑ then Shift + ↑ three times; type the quoted criterion and confirm.',
    keys: workflow.keys, basePoints: 60_000, deadlineMs: 30_000,
    sheet: {
      heading: 'CASH FLOW / NEGATIVE PERIODS', formula: 'B6 · count the negative cash-flow periods', selection: [4],
      rows: [
        { label: 'Q1 cash flow', before: '-125', after: '-125' },
        { label: 'Q2 cash flow', before: '150', after: '150' },
        { label: 'Q3 cash flow', before: '-175', after: '-175' },
        { label: 'Q4 cash flow', before: '50', after: '50' },
        { label: 'Negative periods', before: '—', after: '2' },
      ],
      frames: workflow.frames, successMessage: 'COUNTIF confirmed in B6 · preset count shown.',
    },
    callout: 'CRITERIA CRUSH!',
  };
}

function sumifPrompt(): GamePrompt {
  const workflow = authoredWorkflow([3], [2]);
  workflow.type('=SUMIF(');
  workflow.action(left(), '=SUMIF(C5', [3], [1]);
  workflow.action(left(), '=SUMIF(B5', [3], [0]);
  workflow.action(up(), '=SUMIF(B4', [2]);
  workflow.action(extendUp(), '=SUMIF(B3:B4', [1, 2]);
  workflow.action(extendUp(), '=SUMIF(B2:B4', [0, 1, 2]);
  workflow.type(',"Debt",', [3], [2]);
  workflow.action(left(), '=SUMIF(B2:B4,"Debt",C5', [3], [1]);
  workflow.action(up(), '=SUMIF(B2:B4,"Debt",C4', [2]);
  workflow.action(extendUp(), '=SUMIF(B2:B4,"Debt",C3:C4', [1, 2]);
  workflow.action(extendUp(), '=SUMIF(B2:B4,"Debt",C2:C4', [0, 1, 2]);
  workflow.type(')');
  workflow.action(confirm(), '=SUMIF(B2:B4,"Debt",C2:C4)', [3], [2]);
  const rows: SheetRow[] = [
    { label: 'Bond interest', before: 'Debt', after: 'Debt', extraCells: [{ before: '125', after: '125' }, { before: '—', after: '—' }] },
    { label: 'Dividend income', before: 'Equity', after: 'Equity', extraCells: [{ before: '250', after: '250' }, { before: '—', after: '—' }] },
    { label: 'Loan interest', before: 'Debt', after: 'Debt', extraCells: [{ before: '175', after: '175' }, { before: '—', after: '—' }] },
    { label: 'Debt income total', before: '—', after: '—', extraCells: [{ before: '—', after: '—' }, { before: '—', after: '300' }] },
  ];
  return {
    kind: 'formula', id: 'sumif-debt', title: 'SUM DEBT INCOME',
    instruction: 'In D5, sum Debt income. Select the category range B2:B4, type "Debt", then select amount range C2:C4. Each new argument starts from D5.',
    keys: workflow.keys, basePoints: 60_000, deadlineMs: 45_000,
    sheet: {
      heading: 'INCOME / DEBT VS EQUITY', formula: 'D5 · sum income for the Debt category', selection: [3], rows,
      columnHeadings: ['B / CATEGORY', 'C / INCOME', 'D / TOTAL'],
      appearance: { before: { selectedColumns: [2] }, after: { selectedColumns: [2] } },
      frames: workflow.frames, successMessage: 'SUMIF confirmed in D5 · preset Debt total shown.',
    },
    callout: 'CRITERIA CRUSH!',
  };
}

function xlookupPrompt(): GamePrompt {
  const workflow = authoredWorkflow([4], [1]);
  workflow.type('=XLOOKUP(');
  workflow.action(left(), '=XLOOKUP(B6', [4], [0]);
  workflow.type(',', [4], [1]);
  workflow.action(left(), '=XLOOKUP(B6,B6', [4], [0]);
  workflow.action(up(), '=XLOOKUP(B6,B5', [3]);
  workflow.action(extendUp(), '=XLOOKUP(B6,B4:B5', [2, 3]);
  workflow.action(extendUp(), '=XLOOKUP(B6,B3:B5', [1, 2, 3]);
  workflow.action(extendUp(), '=XLOOKUP(B6,B2:B5', [0, 1, 2, 3]);
  workflow.action(anchor(), '=XLOOKUP(B6,$B$2:$B$5', [0, 1, 2, 3]);
  workflow.type(',', [4], [1]);
  workflow.action(up(), '=XLOOKUP(B6,$B$2:$B$5,C5', [3]);
  workflow.action(extendUp(), '=XLOOKUP(B6,$B$2:$B$5,C4:C5', [2, 3]);
  workflow.action(extendUp(), '=XLOOKUP(B6,$B$2:$B$5,C3:C5', [1, 2, 3]);
  workflow.action(extendUp(), '=XLOOKUP(B6,$B$2:$B$5,C2:C5', [0, 1, 2, 3]);
  workflow.action(anchor(), '=XLOOKUP(B6,$B$2:$B$5,$C$2:$C$5', [0, 1, 2, 3]);
  workflow.type(')');
  workflow.action(confirm(), '=XLOOKUP(B6,$B$2:$B$5,$C$2:$C$5)', [4], [1]);
  const appearance: SheetAppearance = { selectedColumns: [1] };
  return {
    kind: 'formula', id: 'xlookup-rate', title: 'LOOK UP INVESTMENT VALUE',
    instruction: 'In C6, look up the code in B6. Lock both data ranges with F4 so the formula can be copied down; leave B6 relative. Each new argument starts from C6.',
    keys: workflow.keys, basePoints: 60_000, deadlineMs: 45_000,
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
      frames: workflow.frames, successMessage: 'XLOOKUP confirmed in C6 · lookup cell stays relative; arrays fixed.',
    },
    callout: 'LOOKUP LAUNCH!',
  };
}

export const FORMULA_PROMPTS: GamePrompt[] = [
  aggregatePrompt('AVERAGE', '25%'), aggregatePrompt('MIN', '20%'), aggregatePrompt('MAX', '30%'),
  sumifPrompt(), countifPrompt(), xlookupPrompt(),
];
