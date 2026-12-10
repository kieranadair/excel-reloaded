import type { GamePrompt, RunTheme } from './types';

const formatting: RunTheme = { id: 'formatting', label: 'FORMAT FRENZY', callout: 'FORMAT FRENZY!' };
const presentation: RunTheme = { id: 'presentation', label: 'SHEET SHOWTIME', callout: 'SHEET SHOWTIME!' };
const filling: RunTheme = { id: 'filling', label: 'FILL THE MODEL', callout: 'MODEL BUILDER!' };
const pasting: RunTheme = { id: 'pasting', label: 'PASTE MASTER', callout: 'PASTE MASTER!' };
const navigation: RunTheme = { id: 'navigation', label: 'MODEL NAVIGATOR', callout: 'GRID GLIDER!' };
const structure: RunTheme = { id: 'structure', label: 'SHEET SHAPER', callout: 'SHEET SHAPER!' };
const auditing: RunTheme = { id: 'auditing', label: 'AUDIT TRAIL', callout: 'AUDIT ACE!' };
const margins: RunTheme = { id: 'margins', label: 'MARGIN MASTERY', callout: 'MARGIN MASTERY!' };
const criteria: RunTheme = { id: 'criteria', label: 'CRITERIA CRUSH', callout: 'CRITERIA CRUSH!' };

const familyThemes: Record<string, RunTheme> = {
  'number-format': formatting, 'percentage-format': formatting, 'currency-format': formatting, 'accounting-format': formatting,
  bold: presentation, 'outline-border': presentation, autofit: presentation, gridlines: presentation, 'freeze-panes': presentation,
  'fill-down': filling, 'fill-right': filling, 'paste-special': pasting,
  'jump-data-edge': navigation, 'select-data-edge': navigation, 'select-structure': navigation, 'worksheet-navigation': navigation,
  'insert-structure': structure, 'delete-structure': structure, 'group-details': structure,
  'trace-references': auditing, 'reference-cycle': auditing,
};
const formulaThemes: Record<string, RunTheme> = {
  'average-margin': margins, 'min-margin': margins, 'max-margin': margins,
  'sumif-debt': criteria, 'countif-negative': criteria,
};

export function withRunTheme(prompt: GamePrompt): GamePrompt {
  const theme = prompt.family ? familyThemes[prompt.family] : formulaThemes[prompt.id];
  return theme ? { ...prompt, theme } : prompt;
}
