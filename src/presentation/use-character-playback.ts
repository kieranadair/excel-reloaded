import { useEffect, useRef, useState } from 'react';
import { createCharacterPlayback } from './character-playback';
import type { CharacterReaction } from './character-reactions';

export function useCharacterPlayback(reaction: CharacterReaction, paused: boolean, enabled: boolean) {
  const player = useRef(createCharacterPlayback(reaction));
  const [frame, setFrame] = useState(player.current.snapshot());
  useEffect(() => {
    if (!enabled) return;
    player.current.observe(reaction);
    setFrame(player.current.snapshot());
  }, [reaction, enabled]);
  useEffect(() => {
    if (!enabled || paused) return;
    let previous = performance.now();
    let painted = previous;
    let request = 0;
    const syncVisibility = () => { previous = performance.now(); painted = previous; };
    document.addEventListener('visibilitychange', syncVisibility);
    function tick(now: number) {
      const delta = now - previous;
      previous = now;
      player.current.advance(delta, document.hidden);
      if (now - painted >= 50 && !document.hidden) {
        painted = now;
        setFrame(player.current.snapshot());
      }
      request = requestAnimationFrame(tick);
    }
    request = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(request);
      document.removeEventListener('visibilitychange', syncVisibility);
    };
  }, [enabled, paused]);
  return enabled ? frame : { reaction, elapsedMs: 0 };
}
