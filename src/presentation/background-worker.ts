/// <reference lib="webworker" />
import { backgroundPalette, type BackgroundWorkerRequest, type BackgroundWorkerResponse } from './backgrounds';
import { createFieldRenderer, type FieldPatternId } from './background-fields';
import { renderBackgroundScene } from './background-scenes';

const scope = self as unknown as DedicatedWorkerGlobalScope;
const fields = createFieldRenderer();
let canvas: OffscreenCanvas | null = null;
let context: OffscreenCanvasRenderingContext2D | null = null;
function respond(message: BackgroundWorkerResponse) { scope.postMessage(message); }

scope.onmessage = ({ data }: MessageEvent<BackgroundWorkerRequest>) => {
  try {
    if (data.type === 'init') {
      canvas = data.canvas;
      context = canvas.getContext('2d', { alpha: false });
      respond({ type: context ? 'ready' : 'failed' });
      return;
    }
    if (!canvas || !context) return;
    const frame = data.frame;
    if (canvas.width !== frame.width) canvas.width = frame.width;
    if (canvas.height !== frame.height) canvas.height = frame.height;
    const palette = backgroundPalette(frame.paletteIndex, frame.seconds);
    context.setTransform(1, 0, 0, 1, 0, 0);
    context.globalAlpha = 1;
    context.fillStyle = `rgb(${palette[0].join(',')})`;
    context.fillRect(0, 0, frame.width, frame.height);
    const options = { seconds: frame.seconds, pulse: frame.pulse, palette, width: frame.width, height: frame.height };
    if (frame.presetId === 'chrome-eclipse' || frame.presetId === 'dreamscape-transmission' || frame.presetId === 'spectral-canyon') {
      renderBackgroundScene(context, { ...options, id: frame.presetId });
    } else {
      fields.render(context, { ...options, id: frame.presetId as FieldPatternId });
    }
    respond({ type: 'rendered' });
  } catch {
    respond({ type: 'failed' });
  }
};
