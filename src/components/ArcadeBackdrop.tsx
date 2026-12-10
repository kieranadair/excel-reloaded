import { memo, useEffect, useRef, useState } from 'react';
import { backgroundPresets, backgroundRenderLimits, type BackgroundPresetId, type BackgroundReaction } from '../presentation/backgrounds';
import './backdrop.css';

type BackdropProps = {
  presetId: BackgroundPresetId;
  reaction: BackgroundReaction | null;
  reducedEffects: boolean;
  paused: boolean;
};

export const ArcadeBackdrop = memo(function ArcadeBackdrop({ presetId, reaction, reducedEffects, paused }: BackdropProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const elapsedRef = useRef(0);
  const pulseRef = useRef({ id: -1, at: -10, strength: 0 });
  const [systemReduced, setSystemReduced] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches);

  useEffect(() => {
    const query = window.matchMedia('(prefers-reduced-motion: reduce)');
    const changed = () => setSystemReduced(query.matches);
    query.addEventListener('change', changed);
    return () => query.removeEventListener('change', changed);
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext('2d', { alpha: false });
    if (!canvas || !context) return;
    const scene = backgroundPresets.find(preset => preset.id === presetId) ?? backgroundPresets[0];
    const still = reducedEffects || systemReduced;
    if (reaction && pulseRef.current.id !== reaction.id) {
      pulseRef.current = { id: reaction.id, at: elapsedRef.current, strength: reaction.kind === 'complete' ? .35 : 1 };
    }
    if (still) pulseRef.current.strength = 0;
    let frameId = 0;
    let lastFrameAt = 0;

    const draw = () => {
      const seconds = elapsedRef.current;
      const pulse = still ? 0 : Math.max(0, 1 - (seconds - pulseRef.current.at) / .7) * pulseRef.current.strength;
      context.setTransform(1, 0, 0, 1, 0, 0);
      context.fillStyle = '#080b19';
      context.fillRect(0, 0, canvas.width, canvas.height);
      context.setTransform(canvas.width / 1440, 0, 0, canvas.height / 900, 0, 0);
      scene.render(context, { seconds, pulse });
    };
    const resize = () => {
      const width = Math.max(1, window.innerWidth);
      const height = Math.max(1, window.innerHeight);
      const scale = Math.min(window.devicePixelRatio || 1, backgroundRenderLimits.maxPixelRatio, Math.sqrt(backgroundRenderLimits.maxPixels / (width * height)));
      canvas.width = Math.max(1, Math.floor(width * scale));
      canvas.height = Math.max(1, Math.floor(height * scale));
      draw();
    };
    const frame = (now: number) => {
      if (lastFrameAt === 0) lastFrameAt = now;
      const elapsed = now - lastFrameAt;
      if (elapsed >= 1000 / backgroundRenderLimits.fps) {
        elapsedRef.current += Math.min(elapsed, 100) / 1000;
        lastFrameAt = now;
        draw();
      }
      frameId = requestAnimationFrame(frame);
    };
    const syncAnimation = () => {
      cancelAnimationFrame(frameId);
      lastFrameAt = 0;
      if (!still && !paused && !document.hidden) frameId = requestAnimationFrame(frame);
    };
    resize();
    syncAnimation();
    window.addEventListener('resize', resize);
    document.addEventListener('visibilitychange', syncAnimation);
    return () => {
      cancelAnimationFrame(frameId);
      window.removeEventListener('resize', resize);
      document.removeEventListener('visibilitychange', syncAnimation);
    };
  }, [presetId, reaction, reducedEffects, systemReduced, paused]);

  return <div className="arcade-backdrop rave-backdrop" data-preset={presetId} aria-hidden="true"><canvas ref={canvasRef} /></div>;
});
