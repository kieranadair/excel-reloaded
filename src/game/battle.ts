import { createRound, roundReducer } from './round';
import type { GamePrompt, RoundEvent, RoundState } from './types';
import { BATTLE_SCHEDULE_VERSION, createBattleSchedule } from './battle-schedule';

export const battleRules = {
  health: 1000, quick: 15, ordered: 25, formula: 40,
  clean: 5, fiveClean: 40, ring: 20, maximumHit: 105, countdownMs: 3000,
  cpuMinimumFraction: 0.38, cpuFractionRange: 0.44, cpuErrorChance: 0.16,
};
export type BattleSide = 0 | 1;
export interface BattleAttack { id: number; side: BattleSide; damage: number; special: boolean; specialOrdinal: number; atMs: number }
export interface BattleState {
  phase: 'countdown' | 'playing' | 'finished';
  countdownMs: number;
  elapsedMs: number;
  players: [RoundState, RoundState];
  health: [number, number];
  winner: BattleSide | null;
  outcome: 'knockout' | 'draw' | null;
  attacks: BattleAttack[];
  attackSequence: number;
  computer: boolean;
  frozen: [boolean, boolean];
  cpuRemainingMs: number;
  cpuMistake: boolean;
  cpuRandomState: number;
  scheduleVersion: string;
  promptAt: (index: number) => GamePrompt;
}
export type BattleInput = Extract<RoundEvent, { type: 'keyDown' | 'keyUp' }>;
export type BattleEvent = Exclude<RoundEvent, { type: 'start' }>
  | { type: 'inputs'; elapsedMs: number; inputs: { side: BattleSide; event: BattleInput }[] };
export type BattleResult = 'win' | 'loss' | 'draw';
export function recordBattleResult(record: { wins: number; losses: number }, result: BattleResult) {
  return result === 'draw' ? record : { wins: record.wins + Number(result === 'win'), losses: record.losses + Number(result === 'loss') };
} 

function cpuPlan(round: RoundState, seed: number) {
  const first = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
  const second = (Math.imul(first, 1664525) + 1013904223) >>> 0;
  return { cpuRemainingMs: round.prompt.deadlineMs * (battleRules.cpuMinimumFraction + first / 4294967296 * battleRules.cpuFractionRange),
    cpuMistake: second / 4294967296 < battleRules.cpuErrorChance, cpuRandomState: second };
}
export function createBattle({ seed = Math.floor(Math.random() * 4294967296), promptAt, computer = true }: { seed?: number; computer?: boolean; promptAt?: (index: number) => GamePrompt } = {}): BattleState {
  const schedule = createBattleSchedule(seed);
  const at = promptAt ?? ((index: number) => schedule.at(index));
  const makeRound = () => roundReducer(createRound({ streakRewards: 'fixed', untimed: true, promptAt: at, themedRunChance: 0 }), { type: 'start' });
  const players: [RoundState, RoundState] = [makeRound(), makeRound()];
  const cpuRandomState = (seed ^ 0x7252AB19) >>> 0;
  return { phase: 'countdown', countdownMs: battleRules.countdownMs, elapsedMs: 0,
    players, computer, frozen: [false, false], health: [battleRules.health, battleRules.health], winner: null, outcome: null, attacks: [], attackSequence: 0,
    scheduleVersion: BATTLE_SCHEDULE_VERSION, promptAt: at, ...cpuPlan(players[1], cpuRandomState) };
}

export function battlePosition(round: RoundState) { return round.completions + round.timeouts - Number(round.phase === 'success'); }

function updatePlayer(state: BattleState, side: BattleSide, event: RoundEvent): BattleState {
  if (state.phase !== 'playing' || state.frozen[side]) return state;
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
    const attack = { id: attackSequence, side, damage, special, specialOrdinal: round.awards.filter(award => award.kind === 'streak').length, atMs: state.elapsedMs };
    next = { ...next, health, attackSequence, attacks: [...next.attacks, attack].slice(-12) };
  }
  if (side === 1 && (round.phase !== previous.phase || battlePosition(round) !== battlePosition(previous))) {
    if (round.phase === 'playing') next = { ...next, ...cpuPlan(round, state.cpuRandomState) };
  }
  return next;
}

function completePlayer(state: BattleState, side: BattleSide, mistake = false): BattleState {
  let next = state;
  const press = (code: string, key?: string) => { next = updatePlayer(next, side, { type: 'keyDown', code, key }); };
  const release = (code: string) => { next = updatePlayer(next, side, { type: 'keyUp', code }); };
  if (mistake) {
    press('Unidentified'); release('Unidentified');
  }
  const prompt = next.players[side].prompt;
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

function finishTimestamp(state: BattleState): BattleState {
  if (state.phase !== 'playing' || state.health.every(health => health > 0)) return state;
  const draw = state.health[0] === 0 && state.health[1] === 0;
  return { ...state, phase: 'finished', outcome: draw ? 'draw' : 'knockout', winner: draw ? null : state.health[0] === 0 ? 1 : 0 };
}
function applyInput(state: BattleState, side: BattleSide, event: BattleInput): BattleState {
  if (state.phase === 'countdown') {
    const tracked = roundReducer({ ...state.players[side], phase: 'countdown' }, event);
    const players: BattleState['players'] = [...state.players];
    players[side] = { ...tracked, phase: 'playing', blockedCodes: [...tracked.heldCodes] };
    return { ...state, players };
  }
  return updatePlayer(state, side, event);
}
function advanceBattle(state: BattleState, elapsedMs: number, deferEndpoint = false): BattleState {
  let remainingMs = elapsedMs;
  let next = state;
  if (next.phase === 'countdown') {
    const consumed = Math.min(remainingMs, next.countdownMs);
    remainingMs -= consumed;
    next = { ...next, countdownMs: next.countdownMs - consumed };
    if (next.countdownMs === 0) next = { ...next, phase: 'playing' };
  }
  while (remainingMs > 0 && next.phase === 'playing') {
    const cpuPlaying = next.computer && next.players[1].phase === 'playing';
    const boundary = (round: RoundState) => round.phase === 'success' ? round.successRemainingMs : round.promptRemainingMs;
    const step = Math.min(remainingMs, next.frozen[0] ? Infinity : boundary(next.players[0]), next.frozen[1] ? Infinity : boundary(next.players[1]), cpuPlaying ? next.cpuRemainingMs : Infinity);
    next = { ...next, elapsedMs: next.elapsedMs + step,
      cpuRemainingMs: cpuPlaying ? next.cpuRemainingMs - step : next.cpuRemainingMs };
    remainingMs -= step;
    next = updatePlayer(next, 0, { type: 'tick', elapsedMs: step });
    next = updatePlayer(next, 1, { type: 'tick', elapsedMs: step });
    if (next.computer && next.players[1].phase === 'playing' && next.cpuRemainingMs <= 0 && !(deferEndpoint && remainingMs === 0)) next = completePlayer(next, 1, next.cpuMistake);
    next = finishTimestamp(next);
  }
  return next;
}

export function battleReducer(state: BattleState, event: BattleEvent): BattleState {
  if (state.phase === 'finished') return state;
  if (event.type === 'blur') return { ...state, players: state.players.map(round => roundReducer(round, event)) as BattleState['players'] };
  if (event.type === 'tick') {
    if (!Number.isFinite(event.elapsedMs) || event.elapsedMs <= 0) return state;
    return advanceBattle(state, event.elapsedMs);
  }
  const elapsedMs = event.type === 'inputs' ? event.elapsedMs : 0;
  if (!Number.isFinite(elapsedMs) || elapsedMs < 0) return state;
  let next = advanceBattle(state, elapsedMs, true);
  if (next.phase === 'finished') return next;
  const inputs = event.type === 'inputs' ? event.inputs : [{ side: 0 as const, event }];
  for (const input of inputs) next = applyInput(next, input.side, input.event);
  if (next.computer && next.phase === 'playing' && next.players[1].phase === 'playing' && next.cpuRemainingMs <= 0) next = completePlayer(next, 1, next.cpuMistake);
  return finishTimestamp(next);
}

export function battleClaims(state: BattleState, elapsedMs: number, claims: { side: BattleSide; kind: 'complete' | 'miss' }[], resolve = true): BattleState {
  if (state.computer || state.phase === 'finished') return state;
  let next = advanceBattle(state, elapsedMs, true);
  if (next.phase !== 'playing') return next;
  for (const claim of claims) {
    next = claim.kind === 'complete' ? completePlayer(next, claim.side)
      : updatePlayer(next, claim.side, { type: 'keyDown', code: 'Unidentified' });
    next = updatePlayer(next, claim.side, { type: 'blur' });
  }
  return resolve ? finishTimestamp(next) : next;
}
