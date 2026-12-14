import { createRound, roundReducer } from './round';
import type { GamePrompt, RoundEvent, RoundState } from './types';
import { BATTLE_SCHEDULE_VERSION, createBattleSchedule } from './battle-schedule';

export const battleRules = {
  health: 1000, quick: 15, ordered: 25, formula: 40,
  clean: 5, fiveClean: 40, ring: 20, maximumHit: 105, countdownMs: 3000,
  cpuMinimumFraction: 0.38, cpuFractionRange: 0.44, cpuErrorChance: 0.16,
};
export type BattleSide = 0 | 1;
export interface BattleAttack { id: number; side: BattleSide; damage: number; special: boolean; atMs: number }
export interface BattleState {
  phase: 'countdown' | 'playing' | 'finished';
  countdownMs: number;
  elapsedMs: number;
  players: [RoundState, RoundState];
  health: [number, number];
  winner: BattleSide | null;
  attacks: BattleAttack[];
  attackSequence: number;
  cpuRemainingMs: number;
  cpuMistake: boolean;
  cpuRandomState: number;
  scheduleVersion: string;
  promptAt: (index: number) => GamePrompt;
}
export type BattleEvent = Exclude<RoundEvent, { type: 'start' }>;

function cpuPlan(round: RoundState, seed: number) {
  const first = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
  const second = (Math.imul(first, 1664525) + 1013904223) >>> 0;
  return { cpuRemainingMs: round.prompt.deadlineMs * (battleRules.cpuMinimumFraction + first / 4294967296 * battleRules.cpuFractionRange),
    cpuMistake: second / 4294967296 < battleRules.cpuErrorChance, cpuRandomState: second };
}
export function createBattle({ seed = Math.floor(Math.random() * 4294967296), promptAt }: { seed?: number; promptAt?: (index: number) => GamePrompt } = {}): BattleState {
  const schedule = createBattleSchedule(seed);
  const at = promptAt ?? ((index: number) => schedule.at(index));
  const makeRound = () => roundReducer(createRound({ untimed: true, promptAt: at, themedRunChance: 0 }), { type: 'start' });
  const players: [RoundState, RoundState] = [makeRound(), makeRound()];
  const cpuRandomState = (seed ^ 0x7252AB19) >>> 0;
  return { phase: 'countdown', countdownMs: battleRules.countdownMs, elapsedMs: 0,
    players, health: [battleRules.health, battleRules.health], winner: null, attacks: [], attackSequence: 0,
    scheduleVersion: BATTLE_SCHEDULE_VERSION, promptAt: at, ...cpuPlan(players[1], cpuRandomState) };
}

export function battlePosition(round: RoundState) { return round.completions + round.timeouts - Number(round.phase === 'success'); }

function updatePlayer(state: BattleState, side: BattleSide, event: RoundEvent): BattleState {
  if (state.phase !== 'playing') return state;
  const previous = state.players[side];
  const raw = roundReducer(previous, event);
  const round = { ...raw, promptSummaries: raw.promptSummaries.slice(-64), awards: raw.awards.slice(-64) };
  const players: BattleState['players'] = [...state.players];
  players[side] = round;
  let next = { ...state, players };
  if (round.completions > previous.completions) {
    const special = round.lastStreakAward > 0;
    const base = previous.prompt.kind === 'formula' ? battleRules.formula : previous.prompt.kind === 'ordered' ? battleRules.ordered : battleRules.quick;
    const damage = Math.min(battleRules.maximumHit, base + (!round.promptHadError ? battleRules.clean : 0)
      + (special ? battleRules.fiveClean : 0) + (round.lastRunAward ? battleRules.ring : 0));
    const target = side === 0 ? 1 : 0;
    const health: BattleState['health'] = [...next.health];
    health[target] = Math.max(0, health[target] - damage);
    const attackSequence = next.attackSequence + 1;
    const attack = { id: attackSequence, side, damage, special, atMs: state.elapsedMs };
    next = { ...next, health, attackSequence, attacks: [...next.attacks, attack].slice(-12),
      ...(health[target] === 0 ? { phase: 'finished', winner: side } : {}) };
  }
  if (side === 1 && (round.phase !== previous.phase || battlePosition(round) !== battlePosition(previous))) {
    if (round.phase === 'playing') next = { ...next, ...cpuPlan(round, state.cpuRandomState) };
  }
  return next;
}

function completeComputer(state: BattleState): BattleState {
  let next = state;
  const press = (code: string, key?: string) => { next = updatePlayer(next, 1, { type: 'keyDown', code, key }); };
  const release = (code: string) => { next = updatePlayer(next, 1, { type: 'keyUp', code }); };
  if (state.cpuMistake) {
    press('Unidentified'); release('Unidentified');
  }
  const prompt = next.players[1].prompt;
  if (prompt.kind === 'chord') {
    for (const key of prompt.keys) press(key.code);
    for (const key of prompt.keys) release(key.code);
  } else {
    for (const key of prompt.keys) {
      const codes = key.chord ?? [key.code];
      for (const code of codes) press(code, key.character);
      for (const code of [...codes].reverse()) release(code);
    }
  }
  return next;
}

export function battleReducer(state: BattleState, event: BattleEvent): BattleState {
  if (state.phase === 'finished') return state;
  if (event.type === 'blur') return { ...state, players: state.players.map(round => roundReducer(round, event)) as BattleState['players'] };
  if (event.type !== 'tick') {
    if (state.phase === 'countdown') {
      const tracked = roundReducer({ ...state.players[0], phase: 'countdown' }, event);
      return { ...state, players: [{ ...tracked, phase: 'playing', blockedCodes: [...tracked.heldCodes] }, state.players[1]] };
    }
    return updatePlayer(state, 0, event);
  }
  if (!Number.isFinite(event.elapsedMs) || event.elapsedMs <= 0) return state;
  let remainingMs = event.elapsedMs;
  let next = state;
  if (next.phase === 'countdown') {
    const consumed = Math.min(remainingMs, next.countdownMs);
    remainingMs -= consumed;
    next = { ...next, countdownMs: next.countdownMs - consumed };
    if (next.countdownMs === 0) next = { ...next, phase: 'playing' };
  }
  while (remainingMs > 0 && next.phase === 'playing') {
    const cpuPlaying = next.players[1].phase === 'playing';
    const boundary = (round: RoundState) => round.phase === 'success' ? round.successRemainingMs : round.promptRemainingMs;
    const step = Math.min(remainingMs, boundary(next.players[0]), boundary(next.players[1]), cpuPlaying ? next.cpuRemainingMs : Infinity);
    next = { ...next, elapsedMs: next.elapsedMs + step,
      cpuRemainingMs: cpuPlaying ? next.cpuRemainingMs - step : next.cpuRemainingMs };
    remainingMs -= step;
    next = updatePlayer(next, 0, { type: 'tick', elapsedMs: step });
    next = updatePlayer(next, 1, { type: 'tick', elapsedMs: step });
    if (next.phase === 'playing' && next.players[1].phase === 'playing' && next.cpuRemainingMs <= 0) next = completeComputer(next);
  }
  return next;
}
