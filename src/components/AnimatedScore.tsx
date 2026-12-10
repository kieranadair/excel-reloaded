import { useEffect, useRef, useState } from 'react';

export function AnimatedScore({ score, reducedEffects, paused }: { score: number; reducedEffects: boolean; paused: boolean }) {
  const [displayed, setDisplayed] = useState(score);
  const displayedRef = useRef(score);

  useEffect(() => {
    if (reducedEffects || score === 0) {
      displayedRef.current = score;
      setDisplayed(score);
      return;
    }
    if (paused || displayedRef.current === score) return;
    const from = displayedRef.current;
    const startedAt = performance.now();
    let frameId = 0;
    const frame = (now: number) => {
      const fraction = Math.min(1, (now - startedAt) / 500);
      const value = Math.round(from + (score - from) * (1 - (1 - fraction) ** 3));
      displayedRef.current = value;
      setDisplayed(value);
      if (fraction < 1) frameId = requestAnimationFrame(frame);
    };
    frameId = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(frameId);
  }, [score, reducedEffects, paused]);

  return <div className="score-total" aria-label={`Score ${score}`}><span aria-hidden="true">{displayed.toLocaleString('en-US', { minimumIntegerDigits: 6 })}</span></div>;
}
