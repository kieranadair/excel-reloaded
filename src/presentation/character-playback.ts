import type { CharacterReaction } from './character-reactions';
import { getCharacterClip, type BlockCharacterId } from './character-motion';

export interface CharacterPlayback {
  reaction: CharacterReaction;
  elapsedMs: number;
}

export function createCharacterPlayback(characterId: BlockCharacterId, initial: CharacterReaction) {
  let reaction = initial;
  let elapsedMs = 0;
  let lastEventId = initial.id;
  return {
    observe(next: CharacterReaction) {
      if (next.id === lastEventId) return;
      lastEventId = next.id;
      if (!next.reset && reaction.signatureIndex !== undefined && elapsedMs < getCharacterClip(characterId, reaction).durationMs && next.signatureIndex === undefined && next.action !== 'miss') return;
      reaction = next;
      elapsedMs = 0;
    },
    advance(deltaMs: number, paused = false) {
      if (paused) return;
      elapsedMs += Math.max(0, deltaMs);
      const clip = getCharacterClip(characterId, reaction);
      const duration = clip.durationMs;
      if (elapsedMs >= duration) {
        elapsedMs = clip.loop ? elapsedMs % duration : 0;
        if (!clip.loop) reaction = { action: 'idle', id: lastEventId };
      }
    },
    snapshot(): CharacterPlayback { return { reaction, elapsedMs }; },
  };
}
