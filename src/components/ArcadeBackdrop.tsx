import { memo, useEffect, useRef, useState, type CSSProperties } from 'react';
import { backgroundPalette, backgroundRenderLimits, type BackgroundPresetId, type BackgroundReaction, type BackgroundWorkerRequest, type BackgroundWorkerResponse } from '../presentation/backgrounds';
import './backdrop.css';

type BackdropProps = { presetId: BackgroundPresetId; paletteIndex: number; reaction: BackgroundReaction | null; reducedEffects: boolean; paused: boolean };

export const ArcadeBackdrop = memo(function ArcadeBackdrop({ presetId, paletteIndex, reaction, reducedEffects, paused }: BackdropProps) {
  const hostRef = useRef<HTMLDivElement>(null);
  const elapsedRef = useRef(0);
  const pulseRef = useRef({ id: -1, at: -10, strength: 0 });
  const controllerRef = useRef<{ refresh: () => void } | null>(null);
  const [systemReduced, setSystemReduced] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const settingsRef = useRef({ presetId, paletteIndex, reduced: reducedEffects || systemReduced, paused });
  settingsRef.current = { presetId, paletteIndex, reduced: reducedEffects || systemReduced, paused };

  useEffect(() => {
    const query = window.matchMedia('(prefers-reduced-motion: reduce)');
    const changed = () => setSystemReduced(query.matches);
    query.addEventListener('change', changed);
    return () => query.removeEventListener('change', changed);
  }, []);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    host.dataset.renderer = 'fallback';
    if (!('Worker' in window) || !('transferControlToOffscreen' in HTMLCanvasElement.prototype)) return;
    const canvas = document.createElement('canvas');
    host.prepend(canvas);
    let startedWorker: Worker | null = null;
    try {
      startedWorker = new Worker(new URL('../presentation/background-worker.ts', import.meta.url), { type: 'module' });
      const message: BackgroundWorkerRequest = { type: 'init', canvas: canvas.transferControlToOffscreen() };
      startedWorker.postMessage(message, [message.canvas]);
    } catch {
      startedWorker?.terminate();
      canvas.remove();
      return;
    }
    const worker = startedWorker;
    let frameId = 0;
    let lastFrameAt = 0;
    let ready = false;
    let busy = false;
    let dirty = true;
    let failed = false;
    let lastRequestedAt = -Infinity;
    let pendingRenderTimeout: number | null = null;
    const render = () => {
      if (!ready || failed || busy) { dirty = true; return; }
      const remainingDelay = 1000 / backgroundRenderLimits.fps - (performance.now() - lastRequestedAt);
      if (remainingDelay > 0) {
        dirty = true;
        if (pendingRenderTimeout === null) pendingRenderTimeout = window.setTimeout(() => {
          pendingRenderTimeout = null;
          render();
        }, remainingDelay);
        return;
      }
      if (pendingRenderTimeout !== null) window.clearTimeout(pendingRenderTimeout);
      pendingRenderTimeout = null;
      lastRequestedAt = performance.now();
      dirty = false;
      busy = true;
      const settings = settingsRef.current;
      const width = Math.max(1, window.innerWidth), height = Math.max(1, window.innerHeight);
      const scale = Math.min(window.devicePixelRatio || 1, backgroundRenderLimits.maxPixelRatio, Math.sqrt(backgroundRenderLimits.maxPixels / (width * height)));
      const pulse = settings.reduced ? 0 : Math.max(0, 1 - (elapsedRef.current - pulseRef.current.at) / 1.05) * pulseRef.current.strength;
      const message: BackgroundWorkerRequest = { type: 'render', frame: {
        presetId: settings.presetId, paletteIndex: settings.paletteIndex, seconds: elapsedRef.current, pulse,
        width: Math.max(1, Math.floor(width * scale)), height: Math.max(1, Math.floor(height * scale)),
      } };
      worker.postMessage(message);
    };
    const frame = (now: number) => {
      if (lastFrameAt === 0) lastFrameAt = now;
      const elapsed = now - lastFrameAt;
      if (elapsed >= 1000 / backgroundRenderLimits.fps) {
        elapsedRef.current += Math.min(elapsed, 100) / 1000;
        lastFrameAt = now;
        render();
      }
      frameId = requestAnimationFrame(frame);
    };
    const refresh = () => {
      cancelAnimationFrame(frameId);
      lastFrameAt = 0;
      render();
      const settings = settingsRef.current;
      if (!failed && !settings.reduced && !settings.paused && !document.hidden) frameId = requestAnimationFrame(frame);
    };
    const fail = () => {
      failed = true;
      cancelAnimationFrame(frameId);
      if (pendingRenderTimeout !== null) window.clearTimeout(pendingRenderTimeout);
      worker.terminate();
      canvas.remove();
      host.dataset.renderer = 'fallback';
    };
    worker.onmessage = ({ data }: MessageEvent<BackgroundWorkerResponse>) => {
      if (data.type === 'failed') { fail(); return; }
      ready = true;
      busy = false;
      if (data.type === 'rendered') host.dataset.renderer = 'worker';
      if (dirty) render();
    };
    worker.onerror = fail;
    controllerRef.current = { refresh };
    refresh();
    window.addEventListener('resize', refresh);
    document.addEventListener('visibilitychange', refresh);
    return () => {
      cancelAnimationFrame(frameId);
      if (pendingRenderTimeout !== null) window.clearTimeout(pendingRenderTimeout);
      worker.terminate();
      canvas.remove();
      controllerRef.current = null;
      window.removeEventListener('resize', refresh);
      document.removeEventListener('visibilitychange', refresh);
    };
  }, []);

  useEffect(() => {
    if (!reaction) pulseRef.current.strength = 0;
    else if (reaction.id !== pulseRef.current.id) pulseRef.current = { id: reaction.id, at: elapsedRef.current, strength: reaction.kind === 'complete' ? 1 : 1.35 };
    if (reducedEffects || systemReduced) pulseRef.current.strength = 0;
    controllerRef.current?.refresh();
  }, [presetId, paletteIndex, reaction, reducedEffects, systemReduced, paused]);

  const palette = backgroundPalette(paletteIndex, 0);
  const style = { '--fallback-ink': `rgb(${palette[2].join(',')})`, '--fallback-paper': `rgb(${palette[4].join(',')})` } as CSSProperties;
  return <div ref={hostRef} className="arcade-backdrop rave-backdrop" data-preset={presetId} data-palette={paletteIndex} data-paused={paused} aria-hidden="true" style={style}>
    {reaction && <div key={reaction.id} className="fallback-impact" />}
  </div>;
});
