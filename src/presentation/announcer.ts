import { STREAK_CALLOUTS } from '../game/round-config';
import type { RoundState } from '../game/types';
import { createCosmeticRandom } from './cosmetic-random';

const sizeRanks: Partial<Record<number, string>> = {
  5: 'XL!', 10: 'XXL!', 20: 'XXXL!', 30: 'XXXXL!', 50: 'XL OVERLOAD!', 75: 'XL INFINITY!',
};

const runCallouts: Record<string, readonly string[]> = {
  formatting: ['FORMAT FRENZY!', 'STYLE STORM!', 'DECIMAL DESTRUCTION!', 'FORMAT FATALITY!', 'COMMA CARNAGE!'],
  structure: ['GRIDQUAKE!', 'ROW RIOT!', 'COLUMN COLLISION!', 'SHEET SHOCK!', 'GRID REAPER!'],
  navigation: ['REFERENCE RAMPAGE!', 'AUDIT OVERDRIVE!', 'TRACE INVASION!', 'RANGE RAGE!', 'CELL SEEKER!'],
  pasting: ['MASTERPASTER!', 'COPY CARNAGE!', 'FILL FRENZY!', 'PASTE INVASION!', 'CLONE ZONE!'],
  formulas: ['FORMULA FRENZY!', 'FUNCTION FURY!', 'FORMULA FUSION!', 'CALC CARNAGE!', 'FORMULAGEDDON!'],
};

const streakExtras = ['MODEL MAYHEM!', 'EXELERATOR!', 'WORKBOOK WARPATH!', 'KEYBOARD CARNAGE!', 'GRID DOMINATION!', 'SHEET SUPREMACY!', 'CELL SHOCK!', 'SPREADSHEET SAVAGE!'];

export interface AnnouncerCallout {
  text: string;
  detail?: string;
  completion: number;
  kind: 'streak' | 'run';
  bonus: number;
}

export function createAnnouncer(random = createCosmeticRandom()) {
  let useSizeRanks = false;
  const lastChoice = new Map<string, string>();

  function choose(pool: readonly string[], identity: string) {
    const choices = pool.filter(text => text !== lastChoice.get(identity));
    const text = choices[Math.min(choices.length - 1, Math.max(0, Math.floor(random() * choices.length)))];
    lastChoice.set(identity, text);
    return text;
  }

  return {
    startRound() { useSizeRanks = random() < 0.5; },
    callout(state: RoundState): AnnouncerCallout | null {
      const run = state.milestones.find(milestone => milestone.kind === 'run');
      const streak = state.milestones.find(milestone => milestone.kind === 'streak');
      if (!run && !streak) return null;
      const theme = state.themedRun?.theme.id;
      const runText = run ? choose(runCallouts[theme ?? ''] ?? [run.text, 'MODEL MAYHEM!', 'EXELERATOR!'], `run-${theme}`) : undefined;
      const rank = streak ? (useSizeRanks ? sizeRanks[state.streak] : STREAK_CALLOUTS[state.streak]) ?? streak.text : undefined;
      return {
        text: rank ?? runText!,
        detail: rank && runText ? runText : rank && random() < 0.5 ? choose(streakExtras, 'streak-extra') : undefined,
        completion: state.completions,
        kind: run ? 'run' : 'streak',
        bonus: run?.bonus ?? 0,
      };
    },
  };
}
