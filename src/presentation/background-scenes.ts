export type ScenePatternId =
  | 'chrome-eclipse'
  | 'dreamscape-transmission'
  | 'spectral-canyon';

type RGB = readonly [number, number, number];
type Palette = readonly RGB[];
type Context = OffscreenCanvasRenderingContext2D;
type Point = readonly [number, number];

type SceneFrame = {
  id: ScenePatternId;
  seconds: number;
  pulse: number;
  palette: Palette;
  width: number;
  height: number;
};

const WIDTH = 960;
const HEIGHT = 540;
const TAU = Math.PI * 2;

// Index zero is the shared dark ink; fractional bright indices blend the
// supplied spectrum. Highlights retain its hue as they approach white.
function colour(palette: Palette, index: number, highlight = 0): string {
  const count = Math.max(1, palette.length - 1);
  const wrapped = ((index % count) + count) % count;
  const lower = Math.floor(wrapped);
  const a = palette[1 + lower] ?? palette[0]!;
  const b = palette[1 + ((lower + 1) % count)] ?? a;
  const fraction = wrapped - lower;
  const channels = a.map((value, channel) => {
    const mixed = value + (b[channel]! - value) * fraction;
    return Math.round(mixed + (255 - mixed) * highlight);
  });
  return `rgb(${channels.join(',')})`;
}

function ink(palette: Palette): string {
  return `rgb(${palette[0]!.join(',')})`;
}

function polygon(context: Context, points: readonly Point[], fill: string): void {
  context.beginPath();
  points.forEach(([x, y], index) => {
    if (index === 0) context.moveTo(x, y);
    else context.lineTo(x, y);
  });
  context.closePath();
  context.fillStyle = fill;
  context.fill();
}

function sphere(
  context: Context,
  palette: Palette,
  x: number,
  y: number,
  radius: number,
): void {
  const metal = context.createLinearGradient(x - radius, y - radius, x + radius, y + radius);
  metal.addColorStop(0, ink(palette));
  metal.addColorStop(0.19, colour(palette, 0.6, 0.64));
  metal.addColorStop(0.32, colour(palette, 1.3));
  metal.addColorStop(0.46, colour(palette, 1.5, 0.88));
  metal.addColorStop(0.49, colour(palette, 0));
  metal.addColorStop(0.51, ink(palette));
  metal.addColorStop(0.58, colour(palette, 3.8, 0.12));
  metal.addColorStop(0.77, colour(palette, 5.8));
  metal.addColorStop(1, ink(palette));
  context.fillStyle = metal;
  context.beginPath();
  context.arc(x, y, radius, 0, TAU);
  context.fill();
  context.strokeStyle = colour(palette, 1, 0.74);
  context.lineWidth = 1;
  context.beginPath();
  context.arc(x, y, radius * 0.96, Math.PI * 1.05, Math.PI * 1.7);
  context.stroke();
}

function checkerFloor(
  context: Context,
  palette: Palette,
  seconds: number,
  pulse: number,
  horizon: number,
): void {
  context.fillStyle = ink(palette);
  context.fillRect(0, horizon, WIDTH, HEIGHT - horizon);
  const drift = (seconds * 0.32) % 1;
  // 468 quads, painted back to front. The travelling buckle is deliberately
  // geometric, so a completed pattern moves the whole floor, even at rest.
  for (let row = 17; row >= 0; row--) {
    const near = 0.35 + row * 0.23;
    const far = near + 0.23;
    const project = (x: number, depth: number): Point => [
      480 + (x * 115) / depth + Math.sin(depth * 2 + seconds) * pulse * 22,
      horizon + 110 / depth + (Math.sin(x * 0.55 + seconds + depth * 2 + pulse * 2) * pulse * 23) / depth,
    ];
    for (let column = -13; column < 13; column++) {
      const x = column + drift;
      polygon(context, [project(x, near), project(x + 1, near), project(x + 1, far), project(x, far)],
        (row + column) % 2 === 0 ? colour(palette, 3.6) : colour(palette, 0.2));
    }
  }
}

function eclipse(context: Context, frame: SceneFrame): void {
  const { palette, seconds: t, pulse: p } = frame;
  const sky = context.createLinearGradient(0, 0, 0, HEIGHT);
  sky.addColorStop(0, ink(palette));
  sky.addColorStop(0.48, colour(palette, 5.5));
  sky.addColorStop(0.66, colour(palette, 4.7));
  sky.addColorStop(1, colour(palette, 3.4));
  context.fillStyle = sky;
  context.fillRect(0, 0, WIDTH, HEIGHT);
  for (let star = 0; star < 100; star++) {
    context.globalAlpha = 0.3 + (star % 7) * 0.08;
    context.fillStyle = colour(palette, star % 6, 0.55);
    context.fillRect((star * 137.9) % WIDTH, (star * 61.7) % 320, 1 + star % 2, 1 + star % 2);
  }
  context.globalAlpha = 1;
  checkerFloor(context, palette, t, p, 355);
  const x = 480 + Math.sin(t * 0.18) * 35;
  const y = 231 + Math.sin(t * 0.3) * 8;
  const radius = 139 + p * 15;
  sphere(context, palette, x, y, radius);
  context.save();
  context.translate(x, y);
  context.rotate(-0.35 + Math.sin(t * 0.2) * 0.15 + p * 0.24);
  for (let ring = 0; ring < 6; ring++) {
    context.strokeStyle = colour(palette, ring % 2 ? 3.4 : 1, ring % 2 ? 0.36 : 0.12);
    context.lineWidth = ring === 0 ? 3 : 1.2;
    context.beginPath();
    context.ellipse(0, 0, radius * 1.4 + ring * 13 + p * 30, radius * 0.24 + ring * 7 + p * 10, 0, 0, TAU);
    context.stroke();
  }
  context.restore();
}

function dreamscape(context: Context, frame: SceneFrame): void {
  const { palette, seconds: t, pulse: p } = frame;
  const sky = context.createLinearGradient(0, 0, 0, 285);
  sky.addColorStop(0, colour(palette, 0));
  sky.addColorStop(0.45, colour(palette, 1));
  sky.addColorStop(0.8, colour(palette, 3.2, 0.35));
  sky.addColorStop(1, colour(palette, 4));
  context.fillStyle = sky;
  context.fillRect(0, 0, WIDTH, HEIGHT);
  context.globalAlpha = 0.12;
  context.fillStyle = colour(palette, 2, 0.7);
  for (let cloud = 0; cloud < 15; cloud++) {
    context.beginPath();
    context.ellipse((cloud * 127 + t * 12) % 1200 - 120, 25 + (cloud * 47) % 150,
      65 + (cloud % 4) * 12, 7 + (cloud % 3) * 5, 0.1, 0, TAU);
    context.fill();
  }
  context.globalAlpha = 1;
  checkerFloor(context, palette, t, p, 250 + Math.sin(t * 0.2) * 12);
  const orbit = t * 0.2 + p * 0.5;
  for (let index = 0; index < 9; index++) {
    const angle = index * TAU / 9 + orbit;
    sphere(context, palette, 480 + Math.cos(angle) * (175 + p * 75),
      220 + Math.sin(angle) * (92 + p * 20), 12 + (Math.sin(angle) + 1) * 15);
  }
  context.save();
  context.translate(480, 210);
  context.rotate(Math.sin(t * 0.18) * 0.12 + p * 0.24);
  for (let inset = 0; inset < 8; inset++) {
    const scale = 1 - inset * 0.1;
    context.strokeStyle = colour(palette, inset === 0 ? 3 : 1, 0.15);
    context.lineWidth = inset === 0 ? 8 : 2;
    context.beginPath();
    context.moveTo(0, -105 * scale);
    context.lineTo(92 * scale, 62 * scale);
    context.lineTo(-92 * scale, 62 * scale);
    context.closePath();
    context.stroke();
  }
  context.restore();
  sphere(context, palette, 480, 210, 54 + p * 13);
}

function canyon(context: Context, frame: SceneFrame): void {
  const { palette, seconds: t, pulse: p } = frame;
  const glow = context.createRadialGradient(480, 140, 20, 480, 200, 550);
  glow.addColorStop(0, colour(palette, 5.5));
  glow.addColorStop(1, ink(palette));
  context.fillStyle = glow;
  context.fillRect(0, 0, WIDTH, HEIGHT);
  const sweep = (1 - p) * 1300 - 170;
  for (let row = 0; row < 34; row++) {
    const depth = 0.35 + row / 34 * 0.65;
    const baseline = 65 + Math.pow(row / 33, 1.6) * 490;
    const ridge = new Path2D();
    ridge.moveTo(-10, baseline);
    for (let x = -10; x <= 970; x += 6) {
      const center = 420 + Math.sin(t * 0.2) * 80;
      const envelope = Math.exp(-Math.pow((x - center) / 260, 2));
      let wave = (Math.sin(x * 0.024 + t * 2 + row * 0.24) * 21
        + Math.sin(x * 0.057 - t + row * 0.36) * 12
        + Math.cos(x * 0.012 + t * 0.4) * 40) * envelope * depth;
      wave += Math.sin(x * 0.013 + row * 0.3 + t * 0.6) * 40 * depth;
      const impulse = p * 125 * Math.exp(-Math.pow((x - sweep - row * 7) / 120, 2)) * depth;
      ridge.lineTo(x, baseline - Math.abs(wave) * 1.6 - impulse);
    }
    const surface = new Path2D(ridge);
    surface.lineTo(970, 570);
    surface.lineTo(-10, 570);
    surface.closePath();
    context.fillStyle = ink(palette);
    context.fill(surface);
    const gradient = context.createLinearGradient(0, 0, WIDTH, 0);
    for (let stop = 0; stop < 5; stop++) {
      gradient.addColorStop(stop / 4, colour(palette, stop + Math.floor(row / 9), row % 6 === 0 ? 0.22 : 0));
    }
    context.strokeStyle = gradient;
    context.globalAlpha = 0.12;
    context.lineWidth = 9;
    context.stroke(ridge);
    context.globalAlpha = 0.35;
    context.lineWidth = 3.5;
    context.stroke(ridge);
    context.globalAlpha = 1;
    context.lineWidth = row % 6 === 0 ? 1.8 : 1.1;
    context.stroke(ridge);
  }
}

/** Paint a deterministic scene in design coordinates, without leaking state. */
export function renderBackgroundScene(context: Context, frame: SceneFrame): void {
  if (frame.palette.length === 0 || frame.width <= 0 || frame.height <= 0) return;
  context.save();
  context.scale(frame.width / WIDTH, frame.height / HEIGHT);
  context.globalAlpha = 1;
  const sceneFrame = { ...frame, pulse: Math.min(1, Math.max(0, frame.pulse)) };
  if (frame.id === 'chrome-eclipse') eclipse(context, sceneFrame);
  else if (frame.id === 'dreamscape-transmission') dreamscape(context, sceneFrame);
  else canyon(context, sceneFrame);
  context.fillStyle = ink(frame.palette);
  context.globalAlpha = 0.13;
  for (let y = 0; y < HEIGHT; y += 3) context.fillRect(0, y, WIDTH, 1);
  context.restore();
}
