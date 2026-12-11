import type { RoundState } from '../game/types';
import { canonicalKey } from '../game/key-labels';
import { characters, type CharacterId } from './character';

export type AvatarAction = 'idle' | 'input' | 'success' | 'miss' | 'milestone';
export interface CharacterReaction {
  action: AvatarAction;
  id: number;
  basicIndex?: number;
  signatureIndex?: number;
}

function createCosmeticRandom() {
  let seed = globalThis.crypto?.getRandomValues(new Uint32Array(1))[0] || Date.now() || 1;
  return () => {
    seed ^= seed << 13;
    seed ^= seed >>> 17;
    seed ^= seed << 5;
    return (seed >>> 0) / 4_294_967_296;
  };
}

export function createCharacterReactions(random = createCosmeticRandom()) {
  let id = 0;
  const previousSignature = new Map<CharacterId, number>();
  const previousBasic = new Map<string, number>();
  function choose(count: number, previous?: number) {
    const choices = Array.from({ length: count }, (_, index) => index).filter(index => index !== previous);
    return choices[Math.min(choices.length - 1, Math.max(0, Math.floor(random() * choices.length)))];
  }
  return {
    reset(): CharacterReaction { return { action: 'idle', id: ++id }; },
    observe(previous: RoundState, next: RoundState, characterId: CharacterId): CharacterReaction | null {
      let action: AvatarAction;
      let basicIndex: number | undefined;
      let signatureIndex: number | undefined;
      if (next.completions > previous.completions) {
        action = next.milestones.length ? 'milestone' : 'success';
        if (next.multiplier > previous.multiplier) {
          signatureIndex = choose(characters[characterId].signatures.length, previousSignature.get(characterId));
          previousSignature.set(characterId, signatureIndex);
        } else {
          basicIndex = choose(4, previousBasic.get(`${characterId}-complete`));
          previousBasic.set(`${characterId}-complete`, basicIndex);
        }
      } else if (next.errors > previous.errors || next.timeouts > previous.timeouts) action = 'miss';
      else if (next.acceptedKeys.length > previous.acceptedKeys.length || (previous.phase === 'playing' && next.phase === 'playing' && next.heldCodes.some(code => !previous.heldCodes.includes(code) && next.prompt.keys.some(key => key.code === canonicalKey(code))))) {
        action = 'input';
        basicIndex = choose(3, previousBasic.get(`${characterId}-input`));
        previousBasic.set(`${characterId}-input`, basicIndex);
      } else if (next.prompt !== previous.prompt || (previous.phase === 'success' && next.phase === 'playing')) action = 'idle';
      else return null;
      return { action, id: ++id, basicIndex, signatureIndex };
    },
  };
}
