import { CONTENT_VERSION } from './round-config';
import { createRound, nextPrompt } from './round';
import type { GamePrompt } from './types';

export const BATTLE_SCHEDULE_VERSION = `battle-1:${CONTENT_VERSION}`;
export const BATTLE_CHUNK_SIZE = 32;

export function seededRandom(seed: number) {
  let value = seed >>> 0;
  return () => {
    value = (value + 0x6D2B79F5) >>> 0;
    let result = Math.imul(value ^ value >>> 15, 1 | value);
    result ^= result + Math.imul(result ^ result >>> 7, 61 | result);
    return ((result ^ result >>> 14) >>> 0) / 4294967296;
  };
}

export function createBattleSchedule(seed: number) {
  const chunks = new Map<number, readonly GamePrompt[]>();
  return {
    version: BATTLE_SCHEDULE_VERSION,
    chunk(number: number): readonly GamePrompt[] {
      if (!Number.isSafeInteger(number) || number < 0) throw new Error('Invalid schedule chunk');
      const cached = chunks.get(number);
      if (cached) return cached;
      const random = seededRandom((seed ^ Math.imul(number + 1, 0x9E3779B1)) >>> 0);
      let draft = createRound({ random, themedRunChance: 0 });
      const prompts: GamePrompt[] = [];
      for (let index = 0; index < BATTLE_CHUNK_SIZE; index++) {
        prompts.push(draft.prompt);
        draft = nextPrompt({ ...draft, roundRemainingMs: Math.max(0, 90_000 - (number * BATTLE_CHUNK_SIZE + index + 1) * 1500) });
      }
      chunks.set(number, prompts);
      if (chunks.size > 3) chunks.delete(chunks.keys().next().value!);
      return prompts;
    },
    at(index: number): GamePrompt {
      if (!Number.isSafeInteger(index) || index < 0) throw new Error('Invalid schedule position');
      return this.chunk(Math.floor(index / BATTLE_CHUNK_SIZE))[index % BATTLE_CHUNK_SIZE];
    },
  };
}
