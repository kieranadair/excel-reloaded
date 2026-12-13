import type { RoundState } from '../game/types';

export interface AnnouncerCallout {
  text: string;
  detail?: string;
  completion: number;
  kind: 'streak' | 'run';
  bonus: number;
}

export function createAnnouncer() {
  return {
    callout(state: RoundState): AnnouncerCallout | null {
      const streak = state.milestones.find(milestone => milestone.kind === 'streak');
      const run = state.milestones.find(milestone => milestone.kind === 'run');
      const primary = streak ?? run;
      if (!primary) return null;
      return {
        text: primary.text,
        detail: streak && run ? run.text : undefined,
        completion: state.completions,
        kind: primary.kind,
        bonus: state.milestones.reduce((total, milestone) => total + milestone.bonus, 0),
      };
    },
  };
}
