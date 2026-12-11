import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { mkdtempSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { crc32, deflateSync } from 'node:zlib';
import { checkCharacterAssets, inspectAtlas } from './check-character-assets.mjs';

function png(alpha) {
  const chunk = (name, data) => {
    const header = Buffer.alloc(8); header.writeUInt32BE(data.length); header.write(name, 4);
    const checksum = Buffer.alloc(4); checksum.writeUInt32BE(crc32(Buffer.concat([Buffer.from(name), data])));
    return Buffer.concat([header, data, checksum]);
  };
  const header = Buffer.alloc(13); header.writeUInt32BE(2); header.writeUInt32BE(1, 4); header[8] = 8; header[9] = 6;
  return Buffer.concat([Buffer.from('89504e470d0a1a0a', 'hex'), chunk('IHDR', header), chunk('IDAT', deflateSync(Buffer.from([0, 255, 0, 0, 255, 0, 0, 0, alpha]))), chunk('IEND', Buffer.alloc(0))]);
}
const layout = { width: 2, height: 1, columns: 1, rows: 1, idleFrame: 0, completionFrame: 0 };

test('distinguishes real transparency from an RGBA image with an opaque matte', () => {
  assert.equal(inspectAtlas(png(0), layout).transparentFraction, .5);
  assert.throws(() => inspectAtlas(png(255), layout), /transparent background/);
  assert.throws(() => inspectAtlas(png(0), { ...layout, width: 4 }), /width differs/);
});

test('rejects changed assets and missing provenance before accepting the atlas directory', () => {
  const directory = mkdtempSync(join(tmpdir(), 'atlas-check-'));
  try {
    const bytes = png(0);
    writeFileSync(join(directory, 'sprite.png'), bytes);
    const manifest = { atlasLayout: layout, assets: [{ file: 'sprite.png', creator: 'Original fixture', source: 'test', date: '2026-12-11', externalArtworkIncorporated: false, sha256: createHash('sha256').update(bytes).digest('hex') }] };
    writeFileSync(join(directory, 'provenance.json'), JSON.stringify(manifest));
    assert.equal(checkCharacterAssets(directory).status, 'passed');
    writeFileSync(join(directory, 'sprite.png'), png(255));
    assert.throws(() => checkCharacterAssets(directory), /hash mismatch/);
    manifest.assets = [];
    writeFileSync(join(directory, 'provenance.json'), JSON.stringify(manifest));
    assert.throws(() => checkCharacterAssets(directory), /files and provenance/);
  } finally { rmSync(directory, { recursive: true, force: true }); }
});


test('rejects incomplete and duplicate PNG structure even with decodable pixels', () => {
  const bytes = png(0);
  assert.throws(() => inspectAtlas(bytes.subarray(0, bytes.length - 12), layout), /end chunk missing/);
  const duplicateHeader = Buffer.concat([bytes.subarray(0, 33), bytes.subarray(8, 33), bytes.subarray(33)]);
  assert.throws(() => inspectAtlas(duplicateHeader, layout), /Duplicate PNG header/);
  assert.throws(() => inspectAtlas(Buffer.concat([bytes, Buffer.from([0])]), layout), /must be terminal/);
});
