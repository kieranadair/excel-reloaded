import { useEffect, useMemo, useState } from 'react';
import { createCharacterPlayback } from './character-playback';
import type { CharacterReaction } from './character-reactions';
import type { CharacterId } from './character';

export function useCharacterPlayback(reaction: CharacterReaction, paused: boolean, characterId: CharacterId) {
  const player = useMemo(() => characterId === 'max-cells' ? null : createCharacterPlayback(characterId, reaction), [characterId]);
  const [frame, setFrame] = useState(player?.snapshot() ?? { reaction, elapsedMs: 0 });
  useEffect(() => {
    if (!player) return;
    player.observe(reaction);
    setFrame(player.snapshot());
  }, [reaction, player]);
  useEffect(() => {
    if (!player || paused) return;
    const activePlayer = player;
    let previous = performance.now();
    let painted = previous;
    let request = 0;
    const syncVisibility = () => { previous = performance.now(); painted = previous; };
    document.addEventListener('visibilitychange', syncVisibility);
    function tick(now: number) {
      const delta = now - previous;
      previous = now;
      activePlayer.advance(delta, document.hidden);
      if (now - painted >= 50 && !document.hidden) {
        painted = now;
        setFrame(activePlayer.snapshot());
      }
      request = requestAnimationFrame(tick);
    }
    request = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(request);
      document.removeEventListener('visibilitychange', syncVisibility);
    };
  }, [player, paused]);
  return player ? frame : { reaction, elapsedMs: 0 };
}
