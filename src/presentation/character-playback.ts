import type { CharacterReaction } from './character-reactions';

export interface CharacterPlayback {
  reaction: CharacterReaction;
  elapsedMs: number;
}

const durationMs = { idle: 2400, input: 220, success: 600, miss: 380, milestone: 600 };

export function createCharacterPlayback(initial: CharacterReaction) {
  let reaction = initial;
  let elapsedMs = 0;
  let lastEventId = initial.id;
  return {
    observe(next: CharacterReaction) {
      if (next.id === lastEventId) return;
      lastEventId = next.id;
      if (reaction.signatureIndex !== undefined && elapsedMs < 2000 && next.signatureIndex === undefined && next.action !== 'miss') return;
      reaction = next;
      elapsedMs = 0;
    },
    advance(deltaMs: number, paused = false) {
      if (paused) return;
      elapsedMs += Math.max(0, deltaMs);
      const duration = reaction.signatureIndex !== undefined ? 2000 : durationMs[reaction.action];
      if (elapsedMs >= duration) {
        elapsedMs = reaction.action === 'idle' ? elapsedMs % duration : 0;
        if (reaction.action !== 'idle') reaction = { action: 'idle', id: lastEventId };
      }
    },
    snapshot(): CharacterPlayback { return { reaction, elapsedMs }; },
  };
}
