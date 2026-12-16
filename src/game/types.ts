import type { StreakRewardMode, StreakRewardProgress } from './streak-reward';

export interface RunTheme {
  id: string;
  label: string;
  callout: string;
}

export interface PresentationMilestone {
  target?: number;
  id: string;
  kind: 'streak' | 'run';
  text: string;
  bonus: number;
}

export interface ThemedRun {
  theme: RunTheme;
  entryIds: string[];
  completed: number;
  index: number;
  flawless: boolean;
  basePoints: number;
}

export interface PromptInput {
  code: string;
  label: string;
  character?: string;
  chord?: string[];
}

export interface SheetAppearance {
  selectedCells?: { row: number; column: number }[];
  hiddenRows?: number[];
  editing?: boolean;
  referenceCells?: { row: number; column: number }[];
  bold?: boolean;
  outline?: boolean;
  gridlines?: boolean;
  filter?: boolean;
  frozen?: boolean;
  grouped?: boolean;
  trace?: 'precedents' | 'dependents';
  traceRows?: number[];
  activeTab?: string;
  rangeAddress?: string;
  selectedColumns?: number[];
  selectionMode?: 'cells' | 'rows' | 'columns';
}

export interface SheetRow {
  label: string;
  before: string;
  after: string;
  extraCells?: { before: string; after: string }[];
}

export interface GamePrompt {
  kind: 'chord' | 'ordered' | 'formula';
  id: string;
  family?: string;
  theme?: RunTheme;
  variantId?: string;
  title: string;
  instruction: string;
  keys: PromptInput[];
  automaticInput?: { afterStep: number; text: string };
  basePoints: number;
  deadlineMs: number;
  sheet: {
    frames?: { afterStep: number; formula: string; selection: number[]; rows?: SheetRow[]; appearance?: SheetAppearance }[];
    successMessage?: string;
    columnWidth?: { before: number; after: number };
    heading: string;
    formula: string;
    rows: SheetRow[];
    afterRows?: SheetRow[];
    columnHeadings?: string[];
    afterColumnHeadings?: string[];
    rowHeading?: string;
    afterRowHeading?: string;
    appearance?: { before: SheetAppearance; after: SheetAppearance };
    tabs?: string[];
    afterTabs?: string[];
    selection: number[];
  };
  variants?: {
    id: string;
    difficulty: 1 | 2 | 3;
    title?: string;
    instruction: string;
    keys: PromptInput[];
    sheet: GamePrompt['sheet'];
    dialog?: GamePrompt['dialog'];
    deadlineMs?: number;
  }[];
  fixtures?: GamePrompt['sheet'][];
  ribbon?: {
    initialLabel: string;
    tools: { label: string; afterStep: number }[];
    menu?: { afterStep: number; untilStep: number; label: string; options: string[]; selectedIndex: number };
  };
  dialog?: {
    optionsLabel?: string;
    afterStep: number;
    untilStep: number;
    title: string;
    options: string[];
    initialOption: string;
    selectedOption: string;
    selectionAfterStep: number;
  };
  pivot?: {
    sourceRange: string;
    destination: string;
    dialogAfterStep: number;
    confirmationStep: number;
    fields: { name: string; area: 'Rows' | 'Values' }[];
  };
  milestones?: { afterStep: number; label: string }[];
  callout: string;
}

export type RoundPhase = 'ready' | 'playing' | 'success' | 'countdown' | 'results';

export interface RoundOptions {
  streakRewards?: StreakRewardMode;
  untimed?: boolean;
  promptAt?: (index: number) => GamePrompt;
  random?: () => number;
  rewardRandom?: () => number;
  themedRunChance?: number;
  durationMs?: number;
  prompts?: GamePrompt[];
}

export interface RoundAward {
  target?: number;
  kind: 'run' | 'streak';
  name: string;
  id: string;
  bonus: number;
}

export interface PromptSummary {
  entryId: string;
  variantId?: string;
  status: 'clean' | 'recovered' | 'timeout' | 'unfinished';
  workMs: number;
  remainingMs: number;
  errors: number;
  points: number;
  streakBonus: number;
  runBonus: number;
}

export interface RoundState {
  phase: RoundPhase;
  difficulty: 1 | 2 | 3;
  themedRun: ThemedRun | null;
  cleanRuns: number;
  lastRunAward: number;
  ordinaryPromptsSinceRun: number;
  milestones: PresentationMilestone[];
  awards: RoundAward[];
  prompt: GamePrompt;
  acceptedKeys: string[];
  heldCodes: string[];
  blockedCodes: string[];
  previousStepHeldCodes: string[];
  roundRemainingMs: number;
  promptRemainingMs: number;
  successRemainingMs: number;
  countdownRemainingMs: number;
  score: number;
  completions: number;
  cleanCompletions: number;
  errors: number;
  timeouts: number;
  streak: number;
  bestStreak: number;
  scoringVersion: string;
  lastStreakAward: number;
  streakReward: StreakRewardProgress;
  lastAward: number;
  promptHadError: boolean;
  promptErrors: number;
  promptSummaries: PromptSummary[];
  successHoldMs: number;
  remainingBag: GamePrompt[];
  ordinaryCategories: ('shortcut' | 'formula')[];
  options: RoundOptions;
}

export type RoundEvent =
  | { type: 'start'; countdown?: boolean }
  | { type: 'blur' }
  | { type: 'tick'; elapsedMs: number }
  | { type: 'keyDown'; code: string; key?: string; repeat?: boolean; isComposing?: boolean }
  | { type: 'keyUp'; code: string };
