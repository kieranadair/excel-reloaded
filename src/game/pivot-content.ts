import type { GamePrompt } from './types';

export const PIVOT_PROMPTS: GamePrompt[] = [{
  id: 'create-pivot-table', family: 'pivot-table', kind: 'ordered',
  title: 'CREATE A PIVOTTABLE',
  instruction: 'Create a PivotTable from the selected sales table on a new worksheet. The game then arranges Region and Revenue automatically.',
  keys: [
    { code: 'Alt', label: 'Alt' }, { code: 'KeyN', label: 'N' },
    { code: 'KeyV', label: 'V' }, { code: 'KeyT', label: 'T' },
    { code: 'Enter', label: 'Enter' },
  ],
  basePoints: 25_000, deadlineMs: 10_000,
  ribbon: {
    initialLabel: 'INSERT / PIVOTTABLE',
    tools: [{ label: 'PivotTable', afterStep: 3 }],
    menu: { afterStep: 3, untilStep: 4, label: 'Create a PivotTable',
      options: ['From Table/Range', 'From External Data Source', 'From Data Model'], selectedIndex: 0 },
  },
  milestones: [
    { afterStep: 2, label: 'INSERT / PIVOTTABLE' },
    { afterStep: 3, label: 'PIVOTTABLE / FROM TABLE/RANGE' },
    { afterStep: 4, label: 'CREATE PIVOTTABLE / CONFIRM SOURCE AND LOCATION' },
  ],
  pivot: {
    sourceRange: 'SALES!$A$1:$C$5', destination: 'New Worksheet',
    dialogAfterStep: 4, confirmationStep: 5,
    fields: [{ name: 'Region', area: 'Rows' }, { name: 'Revenue', area: 'Values' }],
  },
  sheet: {
    heading: 'SALES / REVENUE BY REGION', formula: 'Sales table selected · summarise revenue by region',
    rows: [
      { label: 'Product A', before: 'East', after: 'East', extraCells: [{ before: '1,250', after: '1,250' }] },
      { label: 'Product B', before: 'West', after: 'West', extraCells: [{ before: '750', after: '750' }] },
      { label: 'Product C', before: 'East', after: 'East', extraCells: [{ before: '1,250', after: '1,250' }] },
      { label: 'Product D', before: 'West', after: 'West', extraCells: [{ before: '1,250', after: '1,250' }] },
    ],
    rowHeading: 'A / PRODUCT', afterRowHeading: 'A / REGION',
    columnHeadings: ['B / REGION', 'C / REVENUE'],
    afterColumnHeadings: ['B / SUM OF REVENUE'],
    selection: [0, 1, 2, 3],
    tabs: ['SALES'], afterTabs: ['SALES', 'PIVOT'],
    appearance: {
      before: { selectedColumns: [0, 1], activeTab: 'SALES', rangeAddress: 'A1:C5' },
      after: { selectedColumns: [0], activeTab: 'PIVOT', rangeAddress: 'A1:B4' },
    },
    frames: [
      { afterStep: 4, formula: 'Source SALES!$A$1:$C$5 · New Worksheet selected · Enter creates the PivotTable', selection: [0, 1, 2, 3] },
      { afterStep: 5, formula: 'Game-assisted setup · Region → Rows · Revenue → Sum of Values', selection: [0, 1, 2] },
    ],
    afterRows: [
      { label: 'East', before: '2,500', after: '2,500' },
      { label: 'West', before: '2,000', after: '2,000' },
      { label: 'Grand Total', before: '4,500', after: '4,500' },
    ],
    successMessage: 'PivotTable created · game-assisted field setup summarises 4,500 revenue by region.',
  },
  callout: 'MODEL MAYHEM!',
}];
