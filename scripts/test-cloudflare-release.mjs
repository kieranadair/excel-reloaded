import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { prepareRelease, verifyRelease } from './cloudflare-release.mjs';

test('deploy and restore reject mismatched source, run and modified or extra artifact files', () => {
  const folder = mkdtempSync(join(tmpdir(), 'excel-release-'));
  try {
    writeFileSync(join(folder, 'index.html'), '<title>EXCELRELOADED</title>');
    prepareRelease(folder, 'a'.repeat(40), '42');
    assert.equal(verifyRelease(folder, 'a'.repeat(40), '42').sourceCommit, 'a'.repeat(40));
    assert.throws(() => verifyRelease(folder, 'b'.repeat(40), '42'), /checked source/);
    assert.throws(() => verifyRelease(folder, 'a'.repeat(40), '43'), /checked run/);
    writeFileSync(join(folder, 'extra.txt'), 'unexpected');
    assert.throws(() => verifyRelease(folder, 'a'.repeat(40), '42'), /Artifact files/);
    rmSync(join(folder, 'extra.txt'));
    writeFileSync(join(folder, 'index.html'), 'changed');
    assert.throws(() => verifyRelease(folder, 'a'.repeat(40), '42'), /Artifact files/);
  } finally {
    rmSync(folder, { recursive: true, force: true });
  }
});
