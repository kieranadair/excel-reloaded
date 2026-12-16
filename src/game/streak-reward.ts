import { CLEAN_GROUP_BONUS, CLEAN_GROUP_SIZE } from './round-config';

export type StreakRewardMode = 'progressive' | 'fixed';
export interface StreakRewardProgress { tier: number; progress: number }

export function streakRewardGoal(tier: number, mode: StreakRewardMode = 'progressive') {
  return {
    target: CLEAN_GROUP_SIZE * (mode === 'fixed' ? 1 : tier + 1),
    bonus: CLEAN_GROUP_BONUS * (mode === 'fixed' ? 1 : tier + 1),
  };
}

export function advanceStreakReward(current: StreakRewardProgress, clean: boolean, mode?: StreakRewardMode) {
  const goal = streakRewardGoal(current.tier, mode);
  const progress = clean ? current.progress + 1 : 0;
  const award = progress === goal.target ? goal : null;
  return { next: { tier: current.tier + Number(Boolean(award)), progress: award ? 0 : progress }, award };
}
