import type { GamePrompt, SheetAppearance } from './types';

export function preparedFormula(
  prompt: Omit<GamePrompt, 'kind' | 'keys' | 'instruction' | 'deadlineMs'>,
  name: string,
  argumentsText: string,
  references: { rows: number[]; columns: number[]; cells?: SheetAppearance['referenceCells'] },
): GamePrompt {
  const prefix = `=${name}`;
  const formula = prefix + argumentsText;
  const keys = [...prefix].map(character => ({
    code: character === '=' ? 'Equal' : `Key${character.toUpperCase()}`,
    label: character,
    character,
  }));
  return {
    ...prompt,
    kind: 'formula',
    instruction: `Type ${prefix}. Prepared arguments fill automatically; press Enter to confirm.`,
    keys: [...keys, { code: 'Enter', label: 'Enter' }],
    deadlineMs: 15_000,
    automaticInput: { afterStep: keys.length, text: argumentsText },
    sheet: {
      ...prompt.sheet,
      frames: [
        ...keys.map((_, index) => ({
          afterStep: index + 1,
          formula: index + 1 === keys.length ? formula : prefix.slice(0, index + 1),
          selection: index + 1 === keys.length ? references.rows : prompt.sheet.selection,
          appearance: {
            selectedColumns: index + 1 === keys.length ? references.columns : prompt.sheet.appearance?.before.selectedColumns ?? [0],
            referenceCells: index + 1 === keys.length ? references.cells : undefined,
          },
        })),
        { afterStep: keys.length + 1, formula, selection: prompt.sheet.selection, appearance: prompt.sheet.appearance?.after },
      ],
    },
  };
}
