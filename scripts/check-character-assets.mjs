import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync } from 'node:fs';
import { basename, join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { crc32, inflateSync } from 'node:zlib';

function paeth(left, up, upperLeft) {
  const prediction = left + up - upperLeft;
  const distances = [Math.abs(prediction - left), Math.abs(prediction - up), Math.abs(prediction - upperLeft)];
  return distances[0] <= distances[1] && distances[0] <= distances[2] ? left : distances[1] <= distances[2] ? up : upperLeft;
}

export function inspectAtlas(bytes, layout) {
  assert.equal(bytes.subarray(0, 8).toString('hex'), '89504e470d0a1a0a', 'Atlas must be PNG');
  const chunks = [];
  let header, ended = false;
  let imageDataFinished = false;
  for (let offset = 8; offset + 12 <= bytes.length;) {
    const length = bytes.readUInt32BE(offset);
    assert.ok(offset + length + 12 <= bytes.length, 'Truncated PNG chunk');
    const type = bytes.toString('ascii', offset + 4, offset + 8);
    const data = bytes.subarray(offset + 8, offset + 8 + length);
    assert.equal(crc32(bytes.subarray(offset + 4, offset + 8 + length)), bytes.readUInt32BE(offset + 8 + length), 'PNG chunk checksum failed');
    assert.ok(header || type === 'IHDR', 'IHDR must be the first PNG chunk');
    assert.ok(['IHDR', 'PLTE', 'IDAT', 'IEND'].includes(type) || (type.charCodeAt(0) & 32) !== 0, 'Unknown critical PNG chunk');
    if (type === 'IHDR') {
      assert.ok(!header, 'Duplicate PNG header');
      header = data;
    }
    if (type === 'IDAT') {
      assert.ok(!imageDataFinished, 'PNG image data must be contiguous');
      chunks.push(data);
    } else if (chunks.length) imageDataFinished = true;
    if (type === 'PLTE') assert.equal(chunks.length, 0, 'PNG palette must precede image data');
    offset += length + 12;
    if (type === 'IEND') {
      assert.equal(length, 0, 'Invalid PNG end chunk');
      assert.equal(offset, bytes.length, 'PNG end chunk must be terminal');
      ended = true;
      break;
    }
  }
  assert.ok(ended, 'PNG end chunk missing');
  assert.equal(header?.length, 13, 'PNG header missing');
  const width = header.readUInt32BE(0), height = header.readUInt32BE(4);
  assert.equal(width, layout.width, 'Atlas width differs from layout');
  assert.equal(height, layout.height, 'Atlas height differs from layout');
  assert.ok(width > 0 && height > 0 && width * height <= 16_777_216, 'Atlas dimensions out of bounds');
  assert.deepEqual([...header.subarray(8)], [8, 6, 0, 0, 0], 'Use non-interlaced 8-bit RGBA PNG');
  const stride = width * 4;
  const inflated = inflateSync(Buffer.concat(chunks), { maxOutputLength: (stride + 1) * height });
  assert.equal(inflated.length, (stride + 1) * height, 'PNG pixel data has wrong length');
  let previous = Buffer.alloc(stride), row = Buffer.alloc(stride), offset = 0, transparent = 0, solid = 0;
  for (let y = 0; y < height; y++) {
    const filter = inflated[offset++];
    assert.ok(filter <= 4, 'Unsupported PNG row filter');
    for (let x = 0; x < stride; x++) {
      const left = x < 4 ? 0 : row[x - 4], up = previous[x], upperLeft = x < 4 ? 0 : previous[x - 4];
      const prediction = filter === 0 ? 0 : filter === 1 ? left : filter === 2 ? up : filter === 3 ? Math.floor((left + up) / 2) : paeth(left, up, upperLeft);
      row[x] = (inflated[offset++] + prediction) & 255;
      if (x % 4 === 3) {
        if (row[x] === 0) transparent++;
        if (row[x] >= 240) solid++;
      }
    }
    [previous, row] = [row, previous];
  }
  const pixels = width * height;
  assert.ok(transparent / pixels >= .05, 'Atlas needs real transparent background pixels');
  assert.ok(solid / pixels >= .01, 'Atlas has no substantial visible sprite');
  return { width, height, transparentFraction: Number((transparent / pixels).toFixed(3)) };
}

export function checkCharacterAssets(directory = 'src/assets/characters') {
  const manifest = JSON.parse(readFileSync(join(directory, 'provenance.json'), 'utf8'));
  const layout = manifest.atlasLayout;
  assert.ok(layout && ['width', 'height', 'columns', 'rows'].every(key => Number.isInteger(layout[key]) && layout[key] > 0), 'Atlas layout must declare positive dimensions');
  assert.equal(layout.width % layout.columns, 0, 'Unequal atlas columns');
  assert.equal(layout.height % layout.rows, 0, 'Unequal atlas rows');
  assert.ok([layout.idleFrame, layout.completionFrame].every(frame => Number.isInteger(frame) && frame >= 0 && frame < layout.columns * layout.rows), 'Atlas frames out of bounds');
  const files = manifest.assets.map(asset => asset.file);
  assert.equal(new Set(files).size, files.length, 'Duplicate atlas provenance');
  assert.deepEqual([...files].sort(), readdirSync(directory).filter(file => file.endsWith('.png')).sort(), 'Atlas files and provenance must match');
  const results = manifest.assets.map(asset => {
    assert.ok(basename(asset.file) === asset.file && asset.file.endsWith('.png'), 'Invalid atlas path');
    assert.ok(asset.creator && asset.source && asset.date && typeof asset.externalArtworkIncorporated === 'boolean', `Incomplete provenance: ${asset.file}`);
    const bytes = readFileSync(join(directory, asset.file));
    assert.equal(createHash('sha256').update(bytes).digest('hex'), asset.sha256, `Atlas hash mismatch: ${asset.file}`);
    return { file: asset.file, ...inspectAtlas(bytes, layout) };
  });
  return { status: 'passed', atlases: results };
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  console.log(JSON.stringify(checkCharacterAssets(process.argv[2])));
}
