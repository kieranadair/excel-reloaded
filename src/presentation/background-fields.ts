export type FieldPatternId =
  | 'fractal-overdose'
  | 'acid-xerox'
  | 'seahorse-spiral'
  | 'psychotropic-ink'
  | 'sonic-engraving'
  | 'hardcore-cut-up'
  | 'pressure-tunnel';

type FieldFrame = {
  id: FieldPatternId;
  seconds: number;
  pulse: number;
  palette: readonly (readonly [number, number, number])[];
  width: number;
  height: number;
};

export function createFieldRenderer() {
  const buffer = new OffscreenCanvas(1, 1);
  const bufferContext = buffer.getContext('2d');
  if (!bufferContext) throw new Error('A 2D canvas is required to render background fields.');
  let pixels = bufferContext.createImageData(1, 1);
  const ramp = new Uint8ClampedArray(256 * 3);

  function render(context: OffscreenCanvasRenderingContext2D, frame: FieldFrame): void {
    const { id, palette } = frame;
    if (!Number.isFinite(frame.width) || !Number.isFinite(frame.height)
      || !(frame.width > 0) || !(frame.height > 0) || !palette.length) return;
    const width = Math.max(1, Math.floor(Math.min(frame.width, 320, frame.width * 180 / frame.height)));
    const height = Math.max(1, Math.floor(Math.min(frame.height, 180, frame.height * 320 / frame.width)));
    if (buffer.width !== width || buffer.height !== height) {
      buffer.width = width;
      buffer.height = height;
      pixels = bufferContext!.createImageData(width, height);
    }

    const seconds = Number.isFinite(frame.seconds) ? frame.seconds : 0;
    const pulse = Number.isFinite(frame.pulse) ? Math.max(0, Math.min(1, frame.pulse)) : 0;
    const brightCount = Math.max(1, palette.length - 1);
    // Colour circulation never changes the fixed fractal seeds or their geometry.
    const colourPhase = seconds * .21;
    for (let index = 0; index < 256; index += 1) {
      const position = ((index / 256 * brightCount + colourPhase) % brightCount + brightCount) % brightCount;
      const lower = Math.floor(position);
      const fraction = position - lower;
      const first = palette[Math.min(lower + 1, palette.length - 1)];
      const second = palette[Math.min((lower + 1) % brightCount + 1, palette.length - 1)];
      const offset = index * 3;
      ramp[offset] = first[0] + (second[0] - first[0]) * fraction;
      ramp[offset + 1] = first[1] + (second[1] - first[1]) * fraction;
      ramp[offset + 2] = first[2] + (second[2] - first[2]) * fraction;
    }

    const dark = palette[0];
    const rotation = seconds * .04 + pulse * .48;
    const cosine = Math.cos(rotation);
    const sine = Math.sin(rotation);
    const zoom = (1 + Math.sin(seconds * .15) * .065) / (1 + pulse * .38);
    const unit = 2 / height;
    const data = pixels.data;
    const seahorseScale = .013 * zoom;
    const inkDrift = seconds * .4;
    let offset = 0;

    for (let y = 0; y < height; y += 1) {
      const v = (y + .5 - height / 2) * unit;
      for (let x = 0; x < width; x += 1) {
        const u = (x + .5 - width / 2) * unit;
        const a = (u * cosine - v * sine) * zoom;
        const b = (u * sine + v * cosine) * zoom;
        let band = 0;
        let darkPixel = false;

        if (id === 'fractal-overdose' || id === 'seahorse-spiral') {
          const seahorse = id === 'seahorse-spiral';
          const ca = seahorse ? -.74543 + (u * cosine - v * sine) * seahorseScale : -.745;
          const cb = seahorse ? .113008 + (u * sine + v * cosine) * seahorseScale : .195;
          let real = seahorse ? 0 : a * .82;
          let imaginary = seahorse ? 0 : b * .82;
          let realSquared = real * real;
          let imaginarySquared = imaginary * imaginary;
          let iteration = 0;
          const limit = seahorse ? 100 : 80;
          while (realSquared + imaginarySquared < 40 && iteration < limit) {
            imaginary = 2 * real * imaginary + cb;
            real = realSquared - imaginarySquared + ca;
            realSquared = real * real;
            imaginarySquared = imaginary * imaginary;
            iteration += 1;
          }
          darkPixel = iteration === limit;
          band = iteration * (seahorse ? 9 : 23);
        } else if (id === 'psychotropic-ink') {
          const foldedX = a + Math.sin(b * 2.6 + inkDrift) * (.7 + pulse * .25)
            + Math.sin(a * 1.8 + b * 2 - seconds * .25) * .3;
          const foldedY = b + Math.sin(a * 2.9 - seconds * .35) * .7
            + Math.cos(b * 2.2 + a * .7 + inkDrift) * .4;
          const fold = Math.sin(foldedX * 3.1 + Math.sin(foldedY * 3.3))
            + Math.cos(foldedY * 3.4 + Math.sin(foldedX * 2.5))
            + Math.sin(foldedX * foldedY * 2 + seconds * .3 + pulse * 2.8);
          const contours = (fold + 3) * 6;
          band = contours * 32;
          darkPixel = contours - Math.floor(contours) < .11;
        } else if (id === 'acid-xerox') {
          const angle = Math.atan2(b, a);
          const radius = Math.sqrt(a * a + b * b);
          const tear = Math.sin(angle * 5 + seconds * .7) * .15
            + pulse * Math.sin(radius * 9 - seconds * 2) * .25;
          const spiral = angle * 7 + Math.log(radius + .12) * 6 - seconds * .5 + tear * 6;
          const radial = radius * 12 + Math.sin(angle * 5 + seconds * .5) * .6 + pulse * 2;
          darkPixel = ((Math.floor(spiral / Math.PI) + Math.floor(radial)) & 1) !== 0;
          band = Math.abs(Math.sin(radial * .48)) < .12 ? 128 : 0;
          if (band === 128) darkPixel = false;
          const tooth = ((x + seconds * 3) % 13 + 13) % 13;
          if (Math.min(y, height - y - 1) < (1 - Math.abs(tooth - 6.5) / 6.5) * (5 + pulse * 7)) darkPixel = true;
          if (x % 4 === 0 && y % 4 === 0) darkPixel = true;
        } else if (id === 'hardcore-cut-up') {
          const angle = Math.atan2(b, a);
          const radius = Math.sqrt(a * a + b * b);
          const shear = a + Math.sin(b * 5 + seconds) * (.2 + pulse * .2)
            + pulse * .25 * Math.sin(b * 16);
          const check = (Math.floor(shear * 9 + seconds * .2)
            + Math.floor(b * 10 + Math.sin(a * 3 - seconds) * 1.3)) & 1;
          const slice = Math.sin(angle * 5 - radius * 9 + seconds * .5 + pulse * 3);
          darkPixel = slice <= .48 && check === 0;
          band = slice > .48 ? 0 : 128;
          if (Math.abs(Math.sin(b * 10 + a * 4 + seconds * .7)) < .07) darkPixel = true;
          const strip = b + a * .24 + Math.sin(a * 3) * .045;
          if (Math.abs(strip - Math.round(strip / .75) * .75) < .045) {
            darkPixel = Math.round(strip / .75) % 2 === 0;
            band = 128;
          }
        } else if (id === 'sonic-engraving') {
          const radius = Math.sqrt((a + .38) * (a + .38) + (b - .12) * (b - .12));
          const pressure = pulse * Math.sin(radius * 11 - (1 - pulse) * 8);
          const warp = a + Math.sin(b * 2.4 + seconds * .5) * .42 + pressure * .3;
          const bend = b + Math.sin(a * 2.8 - seconds * .4) * .4;
          const contour = Math.sin(warp * 34 + Math.sin(bend * 4) * 7)
            + Math.sin(bend * 29 + Math.sin(warp * 3) * 5);
          darkPixel = contour <= -.05;
          band = Math.sin(a * 2 + b * 3 + seconds * .3) > .93 ? 128 : 0;
        } else {
          const radius = Math.sqrt(a * a + b * b);
          const angle = Math.atan2(b, a);
          const depth = Math.log(radius + .075);
          const pressure = pulse * Math.sin(radius * 13 - (1 - pulse) * 7);
          const rings = depth * 15 - seconds * 1.1 + pressure * 4;
          const spokes = angle * 10 + depth * 3 + Math.sin(depth * 4 + seconds * .5) * .8;
          darkPixel = ((Math.floor(rings) + Math.floor(spokes / Math.PI)) & 1) === 0;
          band = Math.abs(Math.sin(rings * .5)) < .16 ? 128 : 0;
          if (radius < .08) darkPixel = true;
        }

        const rampOffset = (((Math.floor(band) % 256) + 256) % 256) * 3;
        // Stationary grit and scan wear imitate rough print without flashing noise.
        const grain = ((x * 127 + y * 83) % 23 - 11) * .65;
        const wear = y % 3 === 0 ? .88 : 1;
        data[offset] = (darkPixel ? dark[0] : ramp[rampOffset]) * wear + grain;
        data[offset + 1] = (darkPixel ? dark[1] : ramp[rampOffset + 1]) * wear + grain;
        data[offset + 2] = (darkPixel ? dark[2] : ramp[rampOffset + 2]) * wear + grain;
        data[offset + 3] = 255;
        offset += 4;
      }
    }

    bufferContext!.putImageData(pixels, 0, 0);
    context.save();
    context.globalAlpha = 1;
    context.imageSmoothingEnabled = false;
    context.drawImage(buffer, 0, 0, frame.width, frame.height);
    context.restore();
  }

  return { render };
}
