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

function coveragePrompt(): GamePrompt {
  return preparedFormula({
    id: 'if-coverage', title: 'CHECK DEBT COVERAGE', basePoints: 60_000,
    instruction: 'Compare EBITDA with debt service and label whether earnings cover the payment.',
    sheet: {
      heading: 'CREDIT / DEBT SERVICE COVERAGE', formula: 'B4 · test whether EBITDA covers debt service', selection: [2],
      rows: [
        { label: 'EBITDA', before: '100', after: '100' },
        { label: 'Debt service', before: '80', after: '80' },
        { label: 'Coverage decision', before: '—', after: 'COVERED' },
      ], successMessage: 'IF confirmed in B4 · 100 covers the payment of 80.',
    }, callout: 'CREDIT CONTROL!',
  }, 'IF', '(B2>=B3,"COVERED","SHORTFALL")', { rows: [0, 1], columns: [0] });
}

function errorMarginPrompt(): GamePrompt {
  return preparedFormula({
    id: 'iferror-margin', title: 'HANDLE A MARGIN ERROR', basePoints: 60_000,
    instruction: 'Return a zero fallback when a margin calculation divides by zero revenue. The fallback avoids an error; it is not a measured margin.',
    sheet: {
      heading: 'REPORTING / ERROR FALLBACK', formula: 'B4 · handle a division error in the margin calculation', selection: [2],
      rows: [
        { label: 'Revenue', before: '0', after: '0' },
        { label: 'Operating profit', before: '-100', after: '-100' },
        { label: 'Margin / fallback', before: '#DIV/0!', after: '0%' },
      ], successMessage: 'IFERROR confirmed in B4 · zero fallback replaces the division error.',
    }, callout: 'ERROR ERASER!',
  }, 'IFERROR', '(B3/B2,0)', { rows: [0, 1], columns: [0] });
}

function multipleCriteriaPrompt(name: 'SUMIFS' | 'COUNTIFS'): GamePrompt {
  const summing = name === 'SUMIFS';
  return preparedFormula({
    id: summing ? 'sumifs-income' : 'countifs-investments',
    title: summing ? 'TOTAL NORTH DEBT INCOME' : 'COUNT NORTH DEBT INVESTMENTS', basePoints: 60_000,
    instruction: summing ? 'Add income only where both conditions hold: Debt investments in the North region.'
      : 'Count investments that satisfy both conditions: Debt category and North region.',
    sheet: {
      heading: 'PORTFOLIO / TWO-CONDITION SCREEN', formula: `E6 · ${summing ? 'sum income' : 'count investments'} for Debt in North`, selection: [4],
      columnHeadings: ['B / CATEGORY', 'C / REGION', 'D / INCOME', 'E / RESULT'],
      appearance: { before: { selectedColumns: [3] }, after: { selectedColumns: [3] } },
      rows: [
        { label: 'Bond A', before: 'Debt', after: 'Debt', extraCells: [{ before: 'North', after: 'North' }, { before: '125', after: '125' }, { before: '—', after: '—' }] },
        { label: 'Loan B', before: 'Debt', after: 'Debt', extraCells: [{ before: 'South', after: 'South' }, { before: '175', after: '175' }, { before: '—', after: '—' }] },
        { label: 'Stock C', before: 'Equity', after: 'Equity', extraCells: [{ before: 'North', after: 'North' }, { before: '250', after: '250' }, { before: '—', after: '—' }] },
        { label: 'Bond D', before: 'Debt', after: 'Debt', extraCells: [{ before: 'North', after: 'North' }, { before: '75', after: '75' }, { before: '—', after: '—' }] },
        { label: summing ? 'Matching income' : 'Matching investments', before: '—', after: '—', extraCells: [{ before: '—', after: '—' }, { before: '—', after: '—' }, { before: '—', after: summing ? '200' : '2' }] },
      ], successMessage: `${name} confirmed in E6 · ${summing ? '125 + 75 = 200' : 'two investments match both conditions'}.`,
    }, callout: 'CRITERIA CRUSH!',
  }, name, summing ? '(D2:D5,B2:B5,"Debt",C2:C5,"North")' : '(B2:B5,"Debt",C2:C5,"North")',
  { rows: [0, 1, 2, 3], columns: summing ? [0, 1, 2] : [0, 1] });
}

function sumproductPrompt(): GamePrompt {
  return preparedFormula({
    id: 'sumproduct-revenue', title: 'CALCULATE TOTAL REVENUE', basePoints: 60_000,
    instruction: 'Multiply each product’s units by its price, then add the results to calculate total revenue.',
    sheet: {
      heading: 'SALES / VOLUME × PRICE', formula: 'D5 · calculate revenue across all products', selection: [3],
      columnHeadings: ['B / UNITS', 'C / PRICE', 'D / TOTAL'],
      appearance: { before: { selectedColumns: [2] }, after: { selectedColumns: [2] } },
      rows: [
        { label: 'Product A', before: '100', after: '100', extraCells: [{ before: '12', after: '12' }, { before: '—', after: '—' }] },
        { label: 'Product B', before: '200', after: '200', extraCells: [{ before: '8', after: '8' }, { before: '—', after: '—' }] },
        { label: 'Product C', before: '50', after: '50', extraCells: [{ before: '20', after: '20' }, { before: '—', after: '—' }] },
        { label: 'Total revenue', before: '—', after: '—', extraCells: [{ before: '—', after: '—' }, { before: '—', after: '3,800' }] },
      ], successMessage: 'SUMPRODUCT confirmed in D5 · product revenues total 3,800.',
    }, callout: 'FORMULA FRENZY!',
  }, 'SUMPRODUCT', '(B2:B4,C2:C4)', { rows: [0, 1, 2], columns: [0, 1] });
}

function aggregateRevenuePrompt(): GamePrompt {
  return preparedFormula({
    id: 'aggregate-revenue', title: 'TOTAL REVENUE WITHOUT ERRORS', basePoints: 60_000,
    instruction: 'Sum valid revenue figures while ignoring errors. AGGREGATE uses 9 for SUM and option 6 to ignore error values.',
    sheet: {
      heading: 'REVENUE / ERROR-TOLERANT TOTAL', formula: 'B6 · total valid figures despite an error', selection: [4],
      rows: [
        { label: 'North', before: '1,200', after: '1,200' },
        { label: 'South', before: '#N/A', after: '#N/A' },
        { label: 'East', before: '800', after: '800' },
        { label: 'West', before: '500', after: '500' },
        { label: 'Valid revenue', before: '—', after: '2,500' },
      ], successMessage: 'AGGREGATE confirmed in B6 · error ignored; valid revenue totals 2,500.',
    }, callout: 'AUDIT OVERDRIVE!',
  }, 'AGGREGATE', '(9,6,B2:B5)', { rows: [0, 1, 2, 3], columns: [0] });
}

function datedCashFlowPrompt(name: 'XNPV' | 'XIRR'): GamePrompt {
  const valuing = name === 'XNPV';
  return preparedFormula({
    id: valuing ? 'xnpv-cashflows' : 'xirr-cashflows',
    title: valuing ? 'VALUE DATED CASH FLOWS' : 'FIND THE DATED RETURN', basePoints: 60_000,
    instruction: valuing ? 'Discount each dated cash flow at 10% per year, including the initial investment, to find its net present value.'
      : 'Find the annual return that makes these dated investment cash flows have zero net present value.',
    sheet: {
      heading: 'INVESTMENT / DATED CASH FLOWS', formula: `D5 · ${valuing ? 'net present value at 10%' : 'annual investment return'}`, selection: [3],
      columnHeadings: ['B / CASH FLOW', 'C / DATE', 'D / RESULT'],
      appearance: { before: { selectedColumns: [2] }, after: { selectedColumns: [2] } },
      rows: [
        { label: 'Initial investment', before: '-1,000', after: '-1,000', extraCells: [{ before: '01 Jan 2025', after: '01 Jan 2025' }, { before: '—', after: '—' }] },
        { label: 'Distribution 1', before: '550', after: '550', extraCells: [{ before: '01 Jan 2026', after: '01 Jan 2026' }, { before: '—', after: '—' }] },
        { label: 'Distribution 2', before: '605', after: '605', extraCells: [{ before: '01 Jan 2027', after: '01 Jan 2027' }, { before: '—', after: '—' }] },
        { label: valuing ? 'Net present value' : 'Annual return', before: '—', after: '—', extraCells: [{ before: '—', after: '—' }, { before: '—', after: valuing ? '0.00' : '10.00%' }] },
      ], successMessage: `${name} confirmed in D5 · ${valuing ? 'discounted inflows of 1,000 offset the initial investment' : '10% annual return balances these dated cash flows'}.`,
    }, callout: 'RETURN RAMPAGE!',
  }, name, valuing ? '(10%,B2:B4,C2:C4)' : '(B2:B4,C2:C4)', { rows: [0, 1, 2], columns: [0, 1] });
}

function reportingMonthPrompt(): GamePrompt {
  return preparedFormula({
    id: 'eomonth-reporting', title: 'SET THE REPORTING MONTH END', basePoints: 60_000,
    instruction: 'Find the final calendar day of the month one month after the starting date.',
    sheet: {
      heading: 'REPORTING / MONTH-END DATE', formula: 'B4 · move one month forward to its final day', selection: [2],
      rows: [
        { label: 'Starting date', before: '15 Jan 2026', after: '15 Jan 2026' },
        { label: 'Months forward', before: '1', after: '1' },
        { label: 'Reporting date', before: '—', after: '28 Feb 2026' },
      ], successMessage: 'EOMONTH confirmed in B4 · February 2026 ends on the 28th.',
    }, callout: 'DATE WITH DESTINY!',
  }, 'EOMONTH', '(B2,B3)', { rows: [0, 1], columns: [0] });
}

export const FORMULA_PROMPTS: GamePrompt[] = [
  aggregatePrompt('AVERAGE', '25%'), aggregatePrompt('MIN', '20%'), aggregatePrompt('MAX', '30%'),
  sumifPrompt(), countifPrompt(), xlookupPrompt(), coveragePrompt(), errorMarginPrompt(), multipleCriteriaPrompt('SUMIFS'), multipleCriteriaPrompt('COUNTIFS'),
  sumproductPrompt(), aggregateRevenuePrompt(),
  datedCashFlowPrompt('XNPV'), datedCashFlowPrompt('XIRR'), reportingMonthPrompt(),
];
