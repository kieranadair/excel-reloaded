export type BackgroundReaction = { id: number; kind: 'complete' | 'streak' | 'run' };
export type BackgroundFrame = { seconds: number; pulse: number };
type SceneRenderer = (context: CanvasRenderingContext2D, frame: BackgroundFrame) => void;
const palette = ['#33cfff', '#e5ff35', '#ff459c', '#9a66ff', '#45ffbe'];

function liquid(context: CanvasRenderingContext2D, { seconds, pulse }: BackgroundFrame) {
  context.lineWidth = 3 + pulse * 4;
  for (let ribbon = 0; ribbon < 12; ribbon += 1) {
    context.beginPath();
    for (let step = 0; step <= 100; step += 1) {
      const angle = step / 100 * Math.PI * 2;
      const radius = 100 + ribbon * 29 + Math.sin(angle * 3 + seconds * .7 + ribbon * .3) * (28 + pulse * 30);
      const x = 720 + Math.cos(angle + seconds * .08) * radius * 1.7;
      const y = 450 + Math.sin(angle) * radius + Math.cos(angle * 4 - seconds * .5) * 25;
      if (step === 0) context.moveTo(x, y); else context.lineTo(x, y);
    }
    context.closePath();
    context.strokeStyle = palette[ribbon % palette.length];
    context.globalAlpha = .35 + ribbon / 30;
    context.stroke();
  }
  context.globalAlpha = 1;
}

function wireframe(context: CanvasRenderingContext2D, { seconds, pulse }: BackgroundFrame) {
  context.lineWidth = 1.5 + pulse * 1.5;
  for (let fan = 0; fan < 3; fan += 1) {
    const centerX = 210 + fan * 510;
    const centerY = 450 + Math.sin(seconds * .4 + fan) * 110;
    for (let line = 0; line < 36; line += 1) {
      const angle = line * .19 + seconds * .22 + fan;
      const radius = 120 + line * 6 + pulse * 45;
      context.strokeStyle = line % 3 === 0 ? '#fff0dc' : '#ff345d';
      context.beginPath();
      context.moveTo(centerX + Math.cos(angle) * radius, centerY + Math.sin(angle) * radius);
      context.lineTo(centerX + Math.cos(angle * 1.7 + 1.2) * radius, centerY + Math.sin(angle * 1.3) * radius);
      context.stroke();
    }
  }
}

function acidTiles(context: CanvasRenderingContext2D, { seconds, pulse }: BackgroundFrame) {
  context.fillStyle = '#e7f522';
  context.fillRect(0, 0, 1440, 900);
  for (let row = 0; row < 8; row += 1) {
    for (let column = 0; column < 13; column += 1) {
      context.save();
      context.translate(column * 130 + (row % 2) * 60, row * 130);
      context.rotate(Math.sin(seconds * .5 + row * .4 + column * .6) * .6 + pulse * .3);
      context.fillStyle = '#25317c';
      context.beginPath();
      context.moveTo(-20, -23); context.lineTo(28, -12); context.lineTo(12, 24); context.lineTo(-28, 9); context.closePath();
      context.fill();
      context.fillStyle = '#72a3af';
      context.beginPath();
      context.moveTo(-20, -23); context.lineTo(28, -12); context.lineTo(8, 0); context.lineTo(-28, 9); context.closePath();
      context.fill();
      context.restore();
    }
  }
}

function raster(context: CanvasRenderingContext2D, { seconds, pulse }: BackgroundFrame) {
  for (let column = 0; column < 7; column += 1) {
    for (let band = 0; band < 32; band += 1) {
      const y = band * 29;
      const wave = Math.sin(band * .3 + seconds * 1.2 + column);
      const width = 65 + (wave + 1) * (30 + pulse * 15);
      const x = column * 240 + Math.sin(seconds * .6 + band * .1) * 35;
      context.fillStyle = palette[(column + Math.floor(band / 8)) % palette.length];
      context.globalAlpha = .4 + (wave + 1) * .25;
      context.fillRect(x - width / 2, y, width, 19 + wave * 5);
      context.fillStyle = '#ffffff';
      context.globalAlpha = .3;
      context.fillRect(x - width / 2, y, width, 2);
    }
  }
  context.globalAlpha = 1;
}

export const backgroundPresets = [
  { id: 'liquid', label: 'LIQUID', render: liquid },
  { id: 'wireframe', label: 'VECTOR', render: wireframe },
  { id: 'acid', label: 'ACID', render: acidTiles },
  { id: 'raster', label: 'RASTER', render: raster },
] as const satisfies readonly { id: string; label: string; render: SceneRenderer }[];
export type BackgroundPresetId = typeof backgroundPresets[number]['id'];

export function nextBackground(current: BackgroundPresetId): BackgroundPresetId {
  return backgroundPresets[(backgroundPresets.findIndex(preset => preset.id === current) + 1) % backgroundPresets.length].id;
}

export const backgroundRenderLimits = { fps: 30, maxPixels: 1_500_000, maxPixelRatio: 1.5 } as const;
