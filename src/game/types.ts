export interface ChordPrompt {
  id: string;
  title: string;
  instruction: string;
  keys: { code: string; label: string }[];
  basePoints: number;
  deadlineMs: number;
  sheet: {
    heading: string;
    formula: string;
    rows: { label: string; before: string; after: string }[];
    selection: number[];
  };
  callout: string;
}

export type RoundPhase = 'ready' | 'playing' | 'success' | 'paused' | 'countdown' | 'results';

export interface RoundOptions {
  random?: () => number;
  durationMs?: number;
  prompts?: ChordPrompt[];
}

export interface RoundState {
  phase: RoundPhase;
  pausedPhase: 'playing' | 'success';
  prompt: ChordPrompt;
  acceptedKeys: string[];
  heldCodes: string[];
  blockedCodes: string[];
  roundRemainingMs: number;
  promptRemainingMs: number;
  successRemainingMs: number;
  countdownRemainingMs: number;
  score: number;
  completions: number;
  errors: number;
  timeouts: number;
  streak: number;
  bestStreak: number;
  multiplier: number;
  lastAward: number;
  promptHadError: boolean;
  remainingBag: ChordPrompt[];
  options: RoundOptions;
}

export type RoundEvent =
  | { type: 'start' | 'pause' | 'resume' }
  | { type: 'tick'; elapsedMs: number }
  | { type: 'keyDown'; code: string; repeat?: boolean }
  | { type: 'keyUp'; code: string };
