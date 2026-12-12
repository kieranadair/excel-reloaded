import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';

const directory = 'src/assets/characters/';
const provenance = JSON.parse(readFileSync(directory + 'block-provenance.json', 'utf8'));
const bytes = readFileSync(directory + provenance.file);
assert.equal(createHash('sha256').update(bytes).digest('hex'), provenance.sha256, 'Block motion provenance mismatch');
const motion = JSON.parse(bytes);
assert.equal(motion.sampleMs, 50, 'Character motion must keep its20fps sample budget');
assert.deepEqual(Object.keys(motion.characters).sort(), [...provenance.characterIds].sort(), 'Block roster mismatch');
const rosterSource = readFileSync('src/game/character-selection.ts', 'utf8');
const rosterLiteral = rosterSource.match(/characterIds\s*=\s*\[([^\]]+)\]/)?.[1];
assert.ok(rosterLiteral, 'Character roster must expose its literal IDs to asset validation');
const rosterIds = [...rosterLiteral.matchAll(/'([^']+)'/g)].map(match => match[1]).filter(id => id !== 'max-cells');
assert.deepEqual(Object.keys(motion.characters).sort(), rosterIds.sort(), 'Game roster has no matching block geometry');
const forbiddenSvg = /<(?:script|foreignObject|iframe|image)\b|\b(?:href|on\w+)\s*=|(?:https?:|javascript:|data:)/i;
let signatures = 0;
for (const [id, character] of Object.entries(motion.characters)) {
  assert.ok(character.layers.length && character.layers.every(layer => typeof layer.part === 'string' && !forbiddenSvg.test(layer.svg)), `Invalid geometry: ${id}`);
  assert.equal(character.signatures.length, 6, `Expected six signatures: ${id}`);
  assert.equal(character.input.length, 3, `Input variation missing: ${id}`);
  assert.equal(character.success.length, 4, `Success variation missing: ${id}`);
  for (const clip of [character.idle, ...character.input, ...character.success, character.miss, ...character.signatures]) {
    assert.ok(clip.durationMs > 0 && clip.frames.length >= Math.ceil(clip.durationMs / motion.sampleMs) + 1, `Incomplete clip including terminal frame: ${id}`);
    assert.equal(clip.loop, clip === character.idle, `Only idle may loop: ${id}`);
    for (const frame of clip.frames) {
      assert.ok(Object.values(frame.pose).every(Number.isFinite), `Invalid pose: ${id}`);
      assert.ok(typeof frame.effects === 'string' && !forbiddenSvg.test(frame.effects), `Invalid effects: ${id}`);
    }
  }
  signatures += character.signatures.length;
}
console.log(`Block character assets passed: ${provenance.characterIds.length}rigs, ${signatures}signatures, local SVG only.`);
