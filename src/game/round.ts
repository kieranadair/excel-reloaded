import { advanceStreakReward } from './streak-reward';
import { rewardCallout } from './reward-callouts';
import { canonicalKey } from './key-labels';
import { GAME_PROMPTS } from './content';
import { DEFAULT_THEMED_RUN_CHANCE, ORDINARY_PROMPTS_BETWEEN_RUNS, SCORING_VERSION, SUCCESS_HOLD_MS, START_COUNTDOWN_MS } from './round-config';
import type { GamePrompt, PresentationMilestone, PromptInput, RoundEvent, RoundOptions, RoundState, RoundAward, ThemedRun } from './types';

export type { GamePrompt, RoundEvent, RoundOptions, RoundState } from './types';

const THEMED_RUN_LENGTH = 5;

function shuffledBag(prompts: GamePrompt[], random: () => number, previousId?: string): GamePrompt[] {
  const bag = [...prompts];
  for (let index = bag.length - 1; index > 0; index -= 1) {
    const otherIndex = Math.floor(random() * (index + 1));
    [bag[index], bag[otherIndex]] = [bag[otherIndex], bag[index]];
  }
  if (bag.length > 1 && bag[0].id === previousId) {
    [bag[0], bag[1]] = [bag[1], bag[0]];
  }
  return bag;
}

type PromptCategory = RoundState['ordinaryCategories'][number];

function promptCategory(prompt: GamePrompt): PromptCategory {
  return prompt.kind === 'formula' ? 'formula' : 'shortcut';
}

function categoryCycle(prompts: GamePrompt[], random: () => number): PromptCategory[] {
  const hasShortcut = prompts.some(prompt => promptCategory(prompt) === 'shortcut');
  const hasFormula = prompts.some(prompt => promptCategory(prompt) === 'formula');
  const categories: PromptCategory[] = hasShortcut && hasFormula
    ? ['shortcut', 'shortcut', 'shortcut', 'shortcut', 'formula']
    : [hasFormula ? 'formula' : 'shortcut'];
  for (let index = categories.length - 1; index > 0; index--) {
    const otherIndex = Math.floor(random() * (index + 1));
    [categories[index], categories[otherIndex]] = [categories[otherIndex], categories[index]];
  }
  return categories;
}

function drawOrdinary(
  prompts: GamePrompt[], remaining: GamePrompt[], quota: PromptCategory[], random: () => number, previousId?: string,
): { entry: GamePrompt; remainingBag: GamePrompt[]; ordinaryCategories: PromptCategory[] } {
  const categories = quota.length > 0 ? [...quota] : categoryCycle(prompts, random);
  const firstCategory = categories[0];
  if (!prompts.some(prompt => promptCategory(prompt) === firstCategory && prompt.id !== previousId)) {
    let alternative = categories.findIndex(category => prompts.some(prompt => promptCategory(prompt) === category && prompt.id !== previousId));
    if (alternative < 0 && prompts.some(prompt => prompt.id !== previousId)) {
      categories.push(...categoryCycle(prompts, random));
      alternative = categories.findIndex(category => prompts.some(prompt => promptCategory(prompt) === category && prompt.id !== previousId));
    }
    if (alternative > 0) [categories[0], categories[alternative]] = [categories[alternative], categories[0]];
  }
  const category = categories.shift()!;
  let bag = remaining;
  if (!bag.some(prompt => promptCategory(prompt) === category)) {
    bag = [...bag, ...shuffledBag(prompts.filter(prompt => promptCategory(prompt) === category), random, previousId)];
  }
  const entry = bag.find(prompt => promptCategory(prompt) === category && prompt.id !== previousId)
    ?? bag.find(prompt => promptCategory(prompt) === category)!;
  return { entry, remainingBag: bag.filter(prompt => prompt.id !== entry.id), ordinaryCategories: categories };
}

function chooseScenario(prompt: GamePrompt, random: () => number, difficulty: 1 | 2 | 3): GamePrompt {
  if (prompt.variants?.length) {
    const eligible = prompt.variants.filter(variant => variant.difficulty <= difficulty);
    const selectedDifficulty = eligible.length > 0
      ? Math.max(...eligible.map(variant => variant.difficulty))
      : Math.min(...prompt.variants.map(variant => variant.difficulty));
    const available = prompt.variants.filter(variant => variant.difficulty === selectedDifficulty);
    const scenario = available[Math.floor(random() * available.length)];
    return {
      ...prompt, variantId: scenario.id, title: scenario.title ?? prompt.title, instruction: scenario.instruction,
      keys: scenario.keys, sheet: scenario.sheet, dialog: scenario.dialog ?? prompt.dialog, deadlineMs: scenario.deadlineMs ?? prompt.deadlineMs,
    };
  }
  if (!prompt.fixtures?.length) return prompt;
  return { ...prompt, sheet: prompt.fixtures[Math.floor(random() * prompt.fixtures.length)] };
}

export function createRound(options: RoundOptions = {}): RoundState {
  const prompts = options.prompts ?? GAME_PROMPTS;
  const durationMs = options.durationMs ?? 90_000;
  if (prompts.length === 0 || prompts.some((prompt) => prompt.deadlineMs <= 0 || prompt.keys.length === 0)) {
    throw new Error('A round requires prompts with keys and positive deadlines.');
  }
  if (!Number.isFinite(durationMs) || durationMs <= 0) {
    throw new Error('Round duration must be positive.');
  }
  const random = options.random ?? Math.random;
  const { entry, remainingBag, ordinaryCategories } = drawOrdinary(prompts, shuffledBag(prompts, random), [], random);
  const prompt = options.promptAt?.(0) ?? chooseScenario(entry, random, 1);
  return {
    phase: 'ready', difficulty: 1,
    themedRun: null, cleanRuns: 0, lastRunAward: 0, ordinaryPromptsSinceRun: 0, milestones: [], awards: [],
    prompt, acceptedKeys: [], heldCodes: [], blockedCodes: [], previousStepHeldCodes: [],
    roundRemainingMs: durationMs, promptRemainingMs: prompt.deadlineMs,
    successRemainingMs: 0, countdownRemainingMs: 0,
    score: 0, completions: 0, cleanCompletions: 0, errors: 0, timeouts: 0, streak: 0, bestStreak: 0, scoringVersion: SCORING_VERSION, lastStreakAward: 0, streakReward: { tier: 0, progress: 0 },
    lastAward: 0, promptHadError: false, promptErrors: 0, promptSummaries: [], successHoldMs: 0, remainingBag, ordinaryCategories, options,
  };
}

function planThemedRun(bag: GamePrompt[], previousId: string, random: () => number, chance: number): { bag: GamePrompt[]; themedRun: ThemedRun | null } {
  const groups = new Map<string, GamePrompt[]>();
  for (const entry of bag) {
    if (entry.theme) groups.set(entry.theme.id, [...(groups.get(entry.theme.id) ?? []), entry]);
  }
  const compatible = [...groups.values()].filter(entries => entries.length >= THEMED_RUN_LENGTH && entries.some(entry => entry.id !== previousId));
  if (compatible.length === 0 || chance === 0 || random() >= chance) return { bag, themedRun: null };
  const candidates = compatible[Math.floor(random() * compatible.length)];
  const first = candidates.find(entry => entry.id !== previousId)!;
  const ordered = [first, ...candidates.filter(entry => entry.id !== first.id)];
  const entries = ordered.slice(0, THEMED_RUN_LENGTH);
  const entryIds = entries.map(entry => entry.id);
  return {
    bag,
    themedRun: { theme: first.theme!, entryIds, completed: 0, index: 0, flawless: true, basePoints: entries.reduce((total, entry) => total + entry.basePoints, 0) },
  };
}

export function nextPrompt(state: RoundState): RoundState {
  if (state.options.promptAt) {
    const prompt = state.options.promptAt(state.completions + state.timeouts);
    return { ...state, phase: 'playing', prompt, themedRun: null,
      promptRemainingMs: prompt.deadlineMs, successRemainingMs: 0, acceptedKeys: [],
      blockedCodes: [...state.heldCodes], previousStepHeldCodes: [], promptHadError: false, promptErrors: 0,
      lastRunAward: 0, lastStreakAward: 0, milestones: [],
    };
  }
  const prompts = state.options.prompts ?? GAME_PROMPTS;
  const random = state.options.random ?? Math.random;
  let bag = state.remainingBag;
  let ordinaryCategories = state.ordinaryCategories;
  let themedRun = state.themedRun && state.themedRun.index < state.themedRun.entryIds.length - 1
    ? { ...state.themedRun, index: state.themedRun.index + 1 }
    : null;
  let ordinaryPromptsSinceRun = state.ordinaryPromptsSinceRun;
  if (!themedRun && ordinaryPromptsSinceRun >= ORDINARY_PROMPTS_BETWEEN_RUNS) {
    const plan = planThemedRun(bag, state.prompt.id, state.options.random ?? Math.random, state.options.themedRunChance ?? DEFAULT_THEMED_RUN_CHANCE);
    bag = plan.bag;
    themedRun = plan.themedRun;
    if (themedRun) ordinaryPromptsSinceRun = 0;
  }
  let entry: GamePrompt;
  let remainingBag: GamePrompt[];
  if (themedRun) {
    entry = bag.find(prompt => prompt.id === themedRun.entryIds[themedRun.index])!;
    remainingBag = bag.filter(prompt => prompt.id !== entry.id);
  } else {
    ({ entry, remainingBag, ordinaryCategories } = drawOrdinary(prompts, bag, ordinaryCategories, random, state.prompt.id));
  }
  const elapsedMs = (state.options.durationMs ?? 90_000) - state.roundRemainingMs;
  const difficulty = elapsedMs >= 60_000 ? 3 : elapsedMs >= 30_000 ? 2 : 1;
  const prompt = chooseScenario(entry, state.options.random ?? Math.random, difficulty);
  return {
    ...state, phase: 'playing', difficulty, themedRun, ordinaryPromptsSinceRun,
    prompt, remainingBag, ordinaryCategories, promptRemainingMs: prompt.deadlineMs,
    successRemainingMs: 0, acceptedKeys: [], blockedCodes: [...state.heldCodes], previousStepHeldCodes: [], promptHadError: false, promptErrors: 0,
    lastRunAward: 0, lastStreakAward: 0, milestones: [],
  };
}

function retainAwards(previous: RoundAward[], milestones: PresentationMilestone[]): RoundAward[] {
  return [...previous, ...milestones.map(milestone => ({
    ...(milestone.target !== undefined ? { target: milestone.target } : {}),
    id: milestone.id, kind: milestone.kind, name: milestone.text, bonus: milestone.bonus,
  }))];
}

function promptSummary(state: RoundState, status: 'clean' | 'recovered' | 'timeout' | 'unfinished', points = 0, streakBonus = 0, runBonus = 0) {
  return { entryId: state.prompt.id, ...(state.prompt.variantId ? { variantId: state.prompt.variantId } : {}),
    status, workMs: state.prompt.deadlineMs - state.promptRemainingMs, remainingMs: state.promptRemainingMs, errors: state.promptErrors,
    points, streakBonus, runBonus };
}

function completePrompt(state: RoundState): RoundState {
  const streak = state.promptHadError ? 0 : state.streak + 1;
  const reward = advanceStreakReward(state.streakReward, !state.promptHadError, state.options.streakRewards);
  const lastStreakAward = reward.award?.bonus ?? 0;
  const remainingFraction = Math.min(1, Math.max(0, state.promptRemainingMs / state.prompt.deadlineMs));
  const lastAward = Math.round(state.prompt.basePoints * (1 + remainingFraction));
  const completions = state.completions + 1;
  const finishesRun = state.themedRun && state.themedRun.index === state.themedRun.entryIds.length - 1;
  const lastRunAward = finishesRun && state.themedRun!.flawless && !state.promptHadError ? state.themedRun!.basePoints : 0;
  const milestones: PresentationMilestone[] = [];
  if (lastStreakAward) milestones.push({ id: `${completions}-streak`, kind: 'streak', target: reward.award!.target, text: rewardCallout('streak', state.awards, undefined, state.options.rewardRandom), bonus: lastStreakAward });
  if (lastRunAward > 0) milestones.push({ id: `${completions}-run`, kind: 'run', text: rewardCallout('run', state.awards, state.themedRun!.theme, state.options.rewardRandom), bonus: lastRunAward });
  return {
    ...state, themedRun: state.themedRun ? { ...state.themedRun, completed: state.themedRun.completed + 1 } : null, phase: 'success', successRemainingMs: SUCCESS_HOLD_MS,
    promptSummaries: [...state.promptSummaries, promptSummary(state, state.promptHadError ? 'recovered' : 'clean', lastAward, lastStreakAward, lastRunAward)],
    score: state.score + lastAward + lastRunAward + lastStreakAward, completions,
    cleanCompletions: state.cleanCompletions + (state.promptHadError ? 0 : 1),
    streak, streakReward: reward.next, bestStreak: Math.max(state.bestStreak, streak), lastStreakAward, lastAward, lastRunAward, milestones, awards: retainAwards(state.awards, milestones),
    cleanRuns: state.cleanRuns + (lastRunAward > 0 ? 1 : 0),
    ordinaryPromptsSinceRun: state.themedRun ? 0 : state.ordinaryPromptsSinceRun + 1,
  };
}

function recogniseChord(state: RoundState): RoundState {
  if (state.phase !== 'playing' || state.prompt.kind !== 'chord') return state;
  const freshHeldKeys = state.heldCodes.filter((held) => !state.blockedCodes.includes(held)).map(canonicalKey);
  const hasExtraHeldKey = state.heldCodes.some((held) => !state.prompt.keys.some((required) => required.code === canonicalKey(held)));
  return !hasExtraHeldKey && state.prompt.keys.every((required) => freshHeldKeys.includes(required.code))
    ? completePrompt(state)
    : state;
}

function recordMistake(state: RoundState, heldCodes: string[]): RoundState {
  return {
    ...state, heldCodes, errors: state.errors + 1, streak: 0, streakReward: { ...state.streakReward, progress: 0 }, promptHadError: true, promptErrors: state.promptErrors + 1,
    themedRun: null, ordinaryPromptsSinceRun: state.themedRun ? 0 : state.ordinaryPromptsSinceRun,
  };
}

function isModifier(code: string): boolean {
  return ['Control', 'Shift', 'Alt', 'Meta'].includes(canonicalKey(code));
}

function completeOrderedStep(state: RoundState, heldCodes: string[], expected: PromptInput): RoundState {
  const next = {
    ...state, heldCodes, acceptedKeys: [...state.acceptedKeys, expected.code],
    previousStepHeldCodes: heldCodes.filter(code => !isModifier(code)),
  };
  return next.acceptedKeys.length === state.prompt.keys.length ? completePrompt(next) : next;
}

function compatibleOrderedHeldKeys(state: RoundState, allowedModifiers: string[], requiredCodes: string[] = []): boolean {
  return state.heldCodes.every(code => {
    const key = canonicalKey(code);
    if (state.blockedCodes.includes(code)) return false;
    if (isModifier(code)) return allowedModifiers.includes(key);
    if (requiredCodes.includes(key)) return !state.previousStepHeldCodes.includes(code);
    return state.acceptedKeys.includes(key);
  });
}

function recogniseOrderedChord(state: RoundState): RoundState {
  if (state.phase !== 'playing' || state.prompt.kind === 'chord') return state;
  const expected = state.prompt.keys[state.acceptedKeys.length];
  if (!expected.chord || !compatibleOrderedHeldKeys(state, expected.chord.filter(isModifier), expected.chord)) return state;
  const freshKeys = state.heldCodes.filter(code => !state.blockedCodes.includes(code) && !state.previousStepHeldCodes.includes(code)).map(canonicalKey);
  return expected.chord.every(code => freshKeys.includes(code))
    ? completeOrderedStep(state, state.heldCodes, expected)
    : state;
}

function pressOrderedKey(state: RoundState, code: string, character: string | undefined): RoundState {
  const expected = state.prompt.keys[state.acceptedKeys.length];
  const key = canonicalKey(code);
  const heldCodes = [...state.heldCodes, code];
  if (expected.chord) {
    if (!expected.chord.includes(key) || state.blockedCodes.includes(code)) return recordMistake(state, heldCodes);
    const next = { ...state, heldCodes };
    if (!compatibleOrderedHeldKeys(next, expected.chord.filter(isModifier), expected.chord)) return recordMistake(state, heldCodes);
    return recogniseOrderedChord(next);
  }
  const allowedModifiers = expected.character !== undefined ? ['Shift'] : state.acceptedKeys.includes('Alt') ? ['Alt'] : [];
  if (expected.character !== undefined && key === 'Shift') {
    return compatibleOrderedHeldKeys(state, allowedModifiers) && !state.blockedCodes.includes(code)
      ? { ...state, heldCodes }
      : recordMistake(state, heldCodes);
  }
  const matches = expected.character !== undefined
    ? character?.toLocaleUpperCase() === expected.character.toLocaleUpperCase()
    : key === expected.code;
  if (!matches || state.blockedCodes.includes(code) || !compatibleOrderedHeldKeys(state, allowedModifiers)) {
    return recordMistake(state, heldCodes);
  }
  return completeOrderedStep(state, heldCodes, expected);
}

function pressKey(state: RoundState, code: string, repeat = false, character?: string): RoundState {
  if (state.phase === 'ready' || state.phase === 'results' || repeat || state.heldCodes.includes(code)) {
    return state;
  }
  const heldCodes = [...state.heldCodes, code];
  if (state.phase !== 'playing') return { ...state, heldCodes };
  const key = canonicalKey(code);
  if (state.prompt.kind !== 'chord') return pressOrderedKey(state, code, character);

  if (!state.prompt.keys.some((required) => required.code === key)) {
    return recordMistake(state, heldCodes);
  }
  const acceptedKeys = state.acceptedKeys.includes(key) ? state.acceptedKeys : [...state.acceptedKeys, key];
  return recogniseChord({ ...state, heldCodes, acceptedKeys });
}

function advanceTime(state: RoundState, elapsedMs: number): RoundState {
  if (!Number.isFinite(elapsedMs) || elapsedMs <= 0) return state;
  let next = state;
  let remainingMs = elapsedMs;
  while (remainingMs > 0) {
    if (next.phase === 'countdown') {
      const consumedMs = Math.min(remainingMs, next.countdownRemainingMs);
      remainingMs -= consumedMs;
      next = { ...next, countdownRemainingMs: next.countdownRemainingMs - consumedMs };
      if (next.countdownRemainingMs === 0) next = { ...next, phase: 'playing', blockedCodes: [...next.heldCodes] };
      continue;
    }
    if (next.phase !== 'playing' && next.phase !== 'success') return next;
    const phaseRemainingMs = next.phase === 'success' ? next.successRemainingMs : next.promptRemainingMs;
    const consumedMs = Math.min(remainingMs, next.options.untimed ? remainingMs : next.roundRemainingMs, phaseRemainingMs);
    remainingMs -= consumedMs;
    next = {
      ...next,
      roundRemainingMs: next.options.untimed ? next.roundRemainingMs : next.roundRemainingMs - consumedMs,
      successHoldMs: next.successHoldMs + (next.phase === 'success' ? consumedMs : 0),
      promptRemainingMs: next.phase === 'playing' ? next.promptRemainingMs - consumedMs : next.promptRemainingMs,
      successRemainingMs: next.phase === 'success' ? next.successRemainingMs - consumedMs : next.successRemainingMs,
    };
    if (!next.options.untimed && next.roundRemainingMs === 0) return { ...next, phase: 'results', heldCodes: [], blockedCodes: [],
      promptSummaries: next.phase === 'playing' ? [...next.promptSummaries, promptSummary(next, 'unfinished')] : next.promptSummaries };
    if (next.phase === 'success' && next.successRemainingMs === 0) next = nextPrompt(next);
    else if (next.phase === 'playing' && next.promptRemainingMs === 0) {
      next = nextPrompt({ ...next, promptSummaries: [...next.promptSummaries, promptSummary(next, 'timeout')], timeouts: next.timeouts + 1, streak: 0, streakReward: { ...next.streakReward, progress: 0 },
        ordinaryPromptsSinceRun: next.themedRun ? 0 : next.ordinaryPromptsSinceRun + 1,
        themedRun: null });
    }
  }
  return next;
}

export function roundReducer(state: RoundState, event: RoundEvent): RoundState {
  switch (event.type) {
    case 'start':
      return { ...createRound(state.options), phase: event.countdown ? 'countdown' : 'playing',
        countdownRemainingMs: event.countdown ? START_COUNTDOWN_MS : 0 };
    case 'tick':
      return advanceTime(state, event.elapsedMs);
    case 'keyDown':
      return event.isComposing ? state : pressKey(state, event.code, event.repeat, event.key);
    case 'keyUp':
      return recogniseOrderedChord(recogniseChord({
        ...state,
        heldCodes: state.heldCodes.filter((code) => code !== event.code),
        blockedCodes: state.blockedCodes.filter((code) => code !== event.code),
        previousStepHeldCodes: state.previousStepHeldCodes.filter(code => code !== event.code),
      }));
    case 'blur':
      return { ...state, heldCodes: [],
        blockedCodes: [...new Set([...state.blockedCodes, ...state.heldCodes])],
        previousStepHeldCodes: [],
      };
  }
}
