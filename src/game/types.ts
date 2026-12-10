export interface GamePrompt {
  kind: 'chord' | 'ordered';
  id: string;
  title: string;
  instruction: string;
  keys: { code: string; label: string }[];
  basePoints: number;
  deadlineMs: number;
  sheet: {
    columnWidth?: { before: number; after: number };
    heading: string;
    formula: string;
    rows: { label: string; before: string; after: string }[];
    selection: number[];
  };
  fixtures?: GamePrompt['sheet'][];
  ribbon?: { initialLabel: string; tools: { label: string; afterStep: number }[] };
  milestones?: { afterStep: number; label: string }[];
  callout: string;
}

export type RoundPhase = 'ready' | 'playing' | 'success' | 'paused' | 'countdown' | 'results';

export interface RoundOptions {
  random?: () => number;
  durationMs?: number;
  prompts?: GamePrompt[];
}

export interface RoundState {
  phase: RoundPhase;
  pausedPhase: 'playing' | 'success';
  prompt: GamePrompt;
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
  remainingBag: GamePrompt[];
  options: RoundOptions;
}

export type RoundEvent =
  | { type: 'start' | 'pause' | 'resume' }
  | { type: 'tick'; elapsedMs: number }
  | { type: 'keyDown'; code: string; repeat?: boolean }
  | { type: 'keyUp'; code: string };
