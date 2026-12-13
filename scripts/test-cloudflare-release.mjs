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

import { previousReleaseArtifact } from './cloudflare-artifacts.mjs';

test('retention preserves a published fallback rather than a newer failed or skipped deployment', async () => {
  const artifacts = [
    { id: 1, name: 'cloudflare-static-good', created_at: '2026-12-01', workflow_run: { id: 10 } },
    { id: 2, name: 'cloudflare-static-failed', created_at: '2026-12-02', workflow_run: { id: 20 } },
    { id: 3, name: 'cloudflare-static-skipped', created_at: '2026-12-03', workflow_run: { id: 30 } },
  ];
  assert.equal(await previousReleaseArtifact(artifacts, '', async run => run === 10), 1);
  assert.equal(await previousReleaseArtifact(artifacts, '10', async () => true), 1);
  await assert.rejects(previousReleaseArtifact(artifacts, '999', async () => true), /Pinned accepted artifact/);
  await assert.rejects(previousReleaseArtifact(artifacts, '20', async run => run === 10), /not successfully published/);
});
