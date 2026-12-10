import { GAME_PROMPTS } from './content';
import type { GamePrompt, RoundEvent, RoundOptions, RoundState } from './types';

export type { GamePrompt, RoundEvent, RoundOptions, RoundState } from './types';

const SUCCESS_HOLD_MS = 1_100;
const RESUME_COUNTDOWN_MS = 3_000;

function canonicalKey(code: string): string {
  return code.replace(/^(Control|Shift|Alt|Meta)(Left|Right)$/, '$1');
}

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

function chooseFixture(prompt: GamePrompt, random: () => number): GamePrompt {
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
  const [entry, ...remainingBag] = shuffledBag(prompts, options.random ?? Math.random);
  const prompt = chooseFixture(entry, options.random ?? Math.random);
  return {
    phase: 'ready', pausedPhase: 'playing', prompt, acceptedKeys: [], heldCodes: [], blockedCodes: [],
    roundRemainingMs: durationMs, promptRemainingMs: prompt.deadlineMs,
    successRemainingMs: 0, countdownRemainingMs: 0,
    score: 0, completions: 0, errors: 0, timeouts: 0, streak: 0, bestStreak: 0, multiplier: 1,
    lastAward: 0, promptHadError: false, remainingBag, options,
  };
}

function nextPrompt(state: RoundState): RoundState {
  const bag = state.remainingBag.length > 0
    ? state.remainingBag
    : shuffledBag(state.options.prompts ?? GAME_PROMPTS, state.options.random ?? Math.random, state.prompt.id);
  const [entry, ...remainingBag] = bag;
  const prompt = chooseFixture(entry, state.options.random ?? Math.random);
  return {
    ...state, phase: 'playing', prompt, remainingBag, promptRemainingMs: prompt.deadlineMs,
    successRemainingMs: 0, acceptedKeys: [], blockedCodes: [...state.heldCodes], promptHadError: false,
  };
}

function completePrompt(state: RoundState): RoundState {
  const streak = state.promptHadError ? 0 : state.streak + 1;
  const multiplier = streak >= 20 ? 4 : streak >= 10 ? 3 : streak >= 5 ? 2 : 1;
  const remainingFraction = Math.min(1, Math.max(0, state.promptRemainingMs / state.prompt.deadlineMs));
  const lastAward = Math.round(state.prompt.basePoints * (1 + remainingFraction) * multiplier);
  return {
    ...state, phase: 'success', successRemainingMs: SUCCESS_HOLD_MS,
    score: state.score + lastAward, completions: state.completions + 1,
    streak, bestStreak: Math.max(state.bestStreak, streak), multiplier, lastAward,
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
  return { ...state, heldCodes, errors: state.errors + 1, streak: 0, multiplier: 1, promptHadError: true };
}

function pressKey(state: RoundState, code: string, repeat = false): RoundState {
  if (state.phase === 'ready' || state.phase === 'results' || repeat || state.heldCodes.includes(code)) {
    return state;
  }
  const heldCodes = [...state.heldCodes, code];
  if (state.phase !== 'playing') return { ...state, heldCodes };
  const key = canonicalKey(code);
  if (state.prompt.kind === 'ordered') {
    const expected = state.prompt.keys[state.acceptedKeys.length];
    const hasBlockingKey = state.heldCodes.some(held => {
      const heldKey = canonicalKey(held);
      return state.blockedCodes.includes(held) || !state.acceptedKeys.includes(heldKey);
    });
    if (key !== expected.code || hasBlockingKey || state.blockedCodes.includes(code)) {
      return recordMistake(state, heldCodes);
    }
    const next = { ...state, heldCodes, acceptedKeys: [...state.acceptedKeys, key] };
    return next.acceptedKeys.length === state.prompt.keys.length ? completePrompt(next) : next;
  }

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
      if (next.countdownRemainingMs === 0) next = { ...next, phase: next.pausedPhase, blockedCodes: [...next.heldCodes] };
      continue;
    }
    if (next.phase !== 'playing' && next.phase !== 'success') return next;
    const phaseRemainingMs = next.phase === 'success' ? next.successRemainingMs : next.promptRemainingMs;
    const consumedMs = Math.min(remainingMs, next.roundRemainingMs, phaseRemainingMs);
    remainingMs -= consumedMs;
    next = {
      ...next,
      roundRemainingMs: next.roundRemainingMs - consumedMs,
      promptRemainingMs: next.phase === 'playing' ? next.promptRemainingMs - consumedMs : next.promptRemainingMs,
      successRemainingMs: next.phase === 'success' ? next.successRemainingMs - consumedMs : next.successRemainingMs,
    };
    if (next.roundRemainingMs === 0) return { ...next, phase: 'results', heldCodes: [], blockedCodes: [] };
    if (next.phase === 'success' && next.successRemainingMs === 0) next = nextPrompt(next);
    else if (next.phase === 'playing' && next.promptRemainingMs === 0) {
      next = nextPrompt({ ...next, timeouts: next.timeouts + 1, streak: 0, multiplier: 1 });
    }
  }
  return next;
}

export function roundReducer(state: RoundState, event: RoundEvent): RoundState {
  switch (event.type) {
    case 'start':
      return { ...createRound(state.options), phase: 'playing' };
    case 'tick':
      return advanceTime(state, event.elapsedMs);
    case 'keyDown':
      return pressKey(state, event.code, event.repeat);
    case 'keyUp':
      return recogniseChord({
        ...state,
        heldCodes: state.heldCodes.filter((code) => code !== event.code),
        blockedCodes: state.blockedCodes.filter((code) => code !== event.code),
      });
    case 'pause':
      if (state.phase !== 'playing' && state.phase !== 'success' && state.phase !== 'countdown') return state;
      return {
        ...state, phase: 'paused', heldCodes: [], blockedCodes: [], countdownRemainingMs: 0,
        pausedPhase: state.phase === 'countdown' ? state.pausedPhase : state.phase,
      };
    case 'resume':
      return state.phase === 'paused'
        ? { ...state, phase: 'countdown', countdownRemainingMs: RESUME_COUNTDOWN_MS }
        : state;
  }
}
