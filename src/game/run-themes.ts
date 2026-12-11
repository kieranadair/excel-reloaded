import type { GamePrompt, RunTheme } from './types';

const formatting: RunTheme = { id: 'formatting', label: 'FORMAT FRENZY', callout: 'FORMAT FRENZY!' };
const structure: RunTheme = { id: 'structure', label: 'GRIDQUAKE', callout: 'GRIDQUAKE!' };
const navigation: RunTheme = { id: 'navigation', label: 'REFERENCE RAMPAGE', callout: 'REFERENCE RAMPAGE!' };
const pasting: RunTheme = { id: 'pasting', label: 'MASTERPASTER', callout: 'MASTERPASTER!' };
const formulas: RunTheme = { id: 'formulas', label: 'FORMULA FRENZY', callout: 'FORMULA FRENZY!' };

const familyThemes: Record<string, RunTheme> = {
  'number-format': formatting, 'percentage-format': formatting, 'currency-format': formatting,
  'accounting-format': formatting, bold: formatting, 'outline-border': formatting,
  autofit: structure, gridlines: structure, 'freeze-panes': structure, autofilter: structure,
  'insert-structure': structure, 'delete-structure': structure, 'group-details': structure,
  'fill-down': pasting, 'fill-right': pasting, 'paste-special': pasting,
  'jump-data-edge': navigation, 'select-data-edge': navigation, 'select-structure': navigation,
  'worksheet-navigation': navigation, 'trace-references': navigation, 'reference-cycle': navigation,
  'audit-model': navigation, 'worksheet-management': structure, 'decimal-places': formatting,
  'sort-records': structure, 'pivot-table': structure,
  autosum: formulas,
};

export function withRunTheme(prompt: GamePrompt): GamePrompt {
  const theme = prompt.kind === 'formula' ? formulas : prompt.family ? familyThemes[prompt.family] : undefined;
  return theme ? { ...prompt, theme } : prompt;
}
