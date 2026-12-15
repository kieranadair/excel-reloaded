import type { RoundAward, RunTheme } from './types';
import { createCosmeticRandom } from '../presentation/cosmetic-random';

const runCallouts: Record<string, readonly string[]> = {
  formatting: ['FORMAT FRENZY!', 'STYLE STORM!', 'DECIMAL DESTRUCTION!', 'FORMAT FATALITY!', 'COMMA CARNAGE!'],
  structure: ['GRIDQUAKE!', 'ROW RIOT!', 'COLUMN COLLISION!', 'SHEET SHOCK!', 'GRID REAPER!'],
  navigation: ['REFERENCE RAMPAGE!', 'AUDIT OVERDRIVE!', 'TRACE INVASION!', 'RANGE RAGE!', 'CELL SEEKER!'],
  pasting: ['MASTERPASTER!', 'COPY CARNAGE!', 'FILL FRENZY!', 'PASTE INVASION!', 'CLONE ZONE!'],
  formulas: ['FORMULA FRENZY!', 'FUNCTION FURY!', 'FORMULA FUSION!', 'CALC CARNAGE!', 'FORMULAGEDDON!'],
};

const streakCallouts = [
  'MODEL MAYHEM!', 'EXELERATOR!', 'WORKBOOK WARPATH!', 'KEYBOARD CARNAGE!',
  'GRID DOMINATION!', 'SHEET SUPREMACY!', 'CELL SHOCK!', 'SPREADSHEET SAVAGE!',
  'REFERENCE RAMPAGE!', 'FORMULA FRENZY!', 'MASTERPASTER!', 'AUDIT OVERDRIVE!',
  'CELL-TACULAR!', 'CELL-TROCITY!', 'CELL-IMANJARO!', 'CELL-POCALYPSE!',
];

let cosmeticRandom: ReturnType<typeof createCosmeticRandom> | undefined;
const nextCosmeticRandom = () => (cosmeticRandom ??= createCosmeticRandom())();

export function rewardCallout(kind: 'streak' | 'run', previous: RoundAward[], theme?: RunTheme, random = nextCosmeticRandom) {
  const pool = kind === 'streak' ? streakCallouts : runCallouts[theme?.id ?? ''] ?? [theme?.callout ?? 'MODEL MAYHEM!'];
  const last = [...previous].reverse().find(award => award.kind === kind)?.name;
  const choices = pool.filter(text => text !== last);
  const available = choices.length ? choices : pool;
  return available[Math.min(available.length - 1, Math.max(0, Math.floor(random() * available.length)))];
}
