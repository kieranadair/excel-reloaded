import type { SeriesFormat } from '../game/battle-series';
import type { CharacterId } from './character';
import { battlePosition, createBattle, type BattleState, type BattleSide } from '../game/battle';
import { BATTLE_SCHEDULE_VERSION } from '../game/battle-schedule';
import { roundReducer } from '../game/round';
import type { GamePrompt } from '../game/types';
import type { FriendBattleChannel, FriendMessage, FriendSnapshot } from '../shared/friend-battle';

export function createFriendChannel(first: FriendSnapshot, send: (message: FriendMessage) => void) {
  const prompts = new Map<number, GamePrompt>();
  let sequence = first.acknowledged;
  let revision = -1;
  let current: BattleState;
  let listener: ((state: BattleState) => void) | null = null;
  const promptAt = (index: number) => {
    const prompt = prompts.get(index);
    if (!prompt) throw new Error('Shared battle schedule unavailable');
    return prompt;
  };
  const receive = (snapshot: FriendSnapshot) => {
    if (snapshot.series.battleId !== first.series.battleId || snapshot.version !== BATTLE_SCHEDULE_VERSION || !snapshot.battle || snapshot.revision <= revision) return;
    revision = snapshot.revision;
    prompts.clear();
    snapshot.prompts.forEach((prompt, offset) => prompts.set(snapshot.firstPrompt + offset, prompt));
    const base = createBattle({ computer: false });
    base.players[0].options = { ...base.players[0].options, promptAt };
    const side = snapshot.side;
    const other = (1 - side) as BattleSide;
    const battle = snapshot.battle;
    const players: BattleState['players'] = [battle.players[side], battle.players[other]].map(round => ({ ...round, options: base.players[0].options })) as BattleState['players'];
    if (current && snapshot.acknowledged <= sequence && battlePosition(players[0]) === battlePosition(current.players[0]) && current.players[0].completions >= players[0].completions && current.players[0].errors >= players[0].errors && battle.phase !== 'finished') {
      players[0] = current.players[0];
    }
    current = { ...battle, frozen: [battle.frozen[side], battle.frozen[other]], players, health: [battle.health[side], battle.health[other]], promptAt,
      winner: battle.winner === null ? null : battle.winner === side ? 0 : 1,
      attacks: battle.attacks.map(attack => ({ ...attack, side: attack.side === side ? 0 : 1 })) };
    for (const index of [...prompts.keys()]) if (index < snapshot.firstPrompt) prompts.delete(index);
    listener?.(current);
  };
  receive(first);
  const channel: FriendBattleChannel & { receive(snapshot: FriendSnapshot): void } = {
    initial: current!, rivalId: first.characters[1 - first.side]!, receive,
    subscribe(callback) { listener = callback; callback(current); return () => { listener = null; }; },
    reduce(state, event) {
      if (state.phase === 'finished') return state;
      let next = state;
      if (event.type === 'tick' || event.type === 'inputs') {
        let elapsed = Math.max(0, event.elapsedMs);
        if (state.phase === 'countdown') {
          const consumed = Math.min(elapsed, state.countdownMs);
          elapsed -= consumed;
          next = { ...state, countdownMs: state.countdownMs - consumed, phase: state.countdownMs === consumed ? 'playing' : 'countdown' };
        }
        if (next.phase === 'playing' && elapsed > 0) {
          const local = next.players[0];
          const boundary = local.phase === 'success' ? local.successRemainingMs : local.promptRemainingMs;
          const advanced = roundReducer(local, { type: 'tick', elapsedMs: Math.min(elapsed, Math.max(0, boundary - 0.001)) });
          next = { ...next, elapsedMs: next.elapsedMs + elapsed, players: [advanced, next.players[1]] };
        }
      }
      const previous = next.players[0];
      let local = previous;
      const inputs = event.type === 'inputs' ? event.inputs.map(input => input.event) : event.type === 'tick' ? [] : [event];
      for (const input of inputs) {
        if (next.phase === 'countdown') {
          const tracked = roundReducer({ ...local, phase: 'countdown' }, input);
          local = { ...tracked, phase: 'playing', blockedCodes: [...tracked.heldCodes] };
        } else local = roundReducer(local, input);
      }
      const kind = local.completions > previous.completions ? 'complete' : local.errors > previous.errors ? 'miss' : null;
      if (kind) send({ type: kind, battleId: first.series.battleId, sequence: ++sequence, version: BATTLE_SCHEDULE_VERSION, index: battlePosition(previous), promptId: previous.prompt.id });
      current = { ...next, players: [{ ...local, promptSummaries: local.promptSummaries.slice(-64), awards: local.awards.slice(-64) }, next.players[1]] };
      return current;
    },
  };
  return channel;
}


export function createFriendSetup(bestOf: SeriesFormat) {
  let sequence = 0;
  let pending = 0;
  let format = bestOf;
  return {
    get format() { return format; },
    reset(snapshot: FriendSnapshot) { sequence = snapshot.acknowledged; pending = sequence; format = snapshot.format; },
    quit(snapshot: FriendSnapshot): FriendMessage { return { type: 'quit', sequence: ++sequence, version: BATTLE_SCHEDULE_VERSION, battleId: snapshot.series.battleId }; },
    sent(nextSequence: number) { sequence = Math.max(sequence, nextSequence); },
    receive(snapshot: FriendSnapshot) {
      sequence = Math.max(sequence, snapshot.acknowledged);
      const acknowledged = snapshot.acknowledged >= pending;
      if (acknowledged) format = snapshot.format;
      return { format, ready: acknowledged ? snapshot.ready[snapshot.side] : null };
    },
    message(snapshot: FriendSnapshot, type: 'ready' | 'configure' | 'format', characterId: CharacterId, nextFormat = format): FriendMessage {
      sequence = Math.max(sequence, snapshot.acknowledged) + 1;
      pending = sequence;
      if (type === 'format') format = nextFormat;
      return { type, sequence, version: BATTLE_SCHEDULE_VERSION, battleId: snapshot.series.battleId, characterId, bestOf: format };
    },
  };
}
