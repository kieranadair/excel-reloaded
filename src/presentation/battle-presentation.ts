import type { BattleState } from '../game/battle';
import type { CharacterId } from './character';
import { createCharacterReactions, type CharacterReaction } from './character-reactions';
import { attackContactMs, createBattleCelebrations, extensions, knockoutFrame, type BattleEffect } from './battle-effects';
import { createCosmeticRandom } from './cosmetic-random';

export function createBattlePresentation(initial: BattleState, characters: [CharacterId, CharacterId], random?: () => number) {
  const performers = [createCharacterReactions(random), createCharacterReactions(random)];
  const chooseCelebration = createBattleCelebrations(random ?? createCosmeticRandom());
  let previous = initial;
  let visualTime = 0;
  let resultElapsedMs = 0;
  let finishDelay = 0;
  let miss: { id: number; start: number } | null = null;
  let signatureReactionId = 1_000_000;
  let effects: BattleEffect[] = [];
  let reactions: [CharacterReaction, CharacterReaction] = [{ action: 'idle', id: 0 }, { action: 'idle', id: 0 }];

  return {
    observe(next: BattleState, visible: boolean) {
      if (next === previous) return;
      if (visible) {
        if (next.players[0].errors > previous.players[0].errors) miss = { id: next.players[0].errors, start: visualTime };
        const observed = performers.map((performer, side) => performer.observe(previous.players[side], next.players[side], characters[side]));
        const additions = next.attacks.filter(attack => attack.id > previous.attackSequence).map(attack => {
          const characterId = characters[attack.side];
          const celebration = attack.special ? chooseCelebration(attack.side, characterId) : undefined;
          if (celebration) observed[attack.side] = { ...observed[attack.side], ...celebration, id: ++signatureReactionId, action: 'milestone' };
          return { ...attack, start: visualTime, characterId, ...celebration };
        });
        if (additions.length) effects = [...effects, ...additions].slice(-12);
        reactions = reactions.map((reaction, side) => observed[side] ?? reaction) as typeof reactions;
      }
      if (previous.phase !== 'finished' && next.phase === 'finished') {
        resultElapsedMs = 0;
        finishDelay = Math.max(0, ...effects.map(effect => effect.start + attackContactMs(effect.signatureIndex === undefined ? undefined
          : extensions[effect.characterId][effect.signatureIndex].launch) - visualTime)) + 120;
      }
      previous = next;
    },
    advance(elapsedMs: number, visible: boolean) {
      if (visible) {
        visualTime += elapsedMs;
        if (previous.phase === 'finished') resultElapsedMs += elapsedMs;
      }
    },
    clearTransient() {
      reactions = [performers[0].reset(), performers[1].reset()];
      effects = [];
      miss = null;
    },
    snapshot() {
      return { visualTime, effects, reactions, knockout: knockoutFrame(resultElapsedMs, finishDelay),
        miss: miss && visualTime - miss.start < 600 ? miss.id : undefined };
    },
  };
}
