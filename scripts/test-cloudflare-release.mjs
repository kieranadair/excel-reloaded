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

import { restoreWorkerConfig } from './restore-worker-config.mjs';
import { mkdirSync } from 'node:fs';

test('restore pairs checked Worker code with the old assets and keeps current database/domain targets', () => {
  const folder = mkdtempSync(join(tmpdir(), 'excel-worker-'));
  try {
    mkdirSync(join(folder, 'server'));
    writeFileSync(join(folder, 'server/worker.ts'), 'export default {}');
    const current = { name: 'excel-reloaded', main: 'server/worker.ts', compatibility_date: '2026-12-14', assets: { directory: './dist', binding: 'ASSETS' }, vars: { RESULTS_ENABLED: 'true' }, d1_databases: [{ database_id: 'current-db' }], routes: [{ pattern: 'current.example' }] };
    const previous = { ...current, compatibility_date: '2026-12-13', d1_databases: [{ database_id: 'old-db' }] };
    const restored = restoreWorkerConfig(current, previous, folder, 'dist');
    assert.equal(restored.main, join(folder, 'server/worker.ts'));
    assert.equal(restored.compatibility_date, '2026-12-13');
    assert.deepEqual(restored.d1_databases, [{ database_id: 'current-db' }]);
    assert.deepEqual(restored.routes, [{ pattern: 'current.example' }]);
    const staticOnly = restoreWorkerConfig(current, { name: 'excel-reloaded' }, folder, 'dist');
    assert.equal(staticOnly.main, undefined);
    assert.equal(staticOnly.vars.RESULTS_ENABLED, 'false');
    assert.throws(() => restoreWorkerConfig(current, { name: 'other' }, folder, 'dist'), /same Worker/);
    assert.throws(() => restoreWorkerConfig(current, { ...previous, main: '../outside.ts' }, folder, 'dist'), /outside checkout/);
  } finally { rmSync(folder, { recursive: true, force: true }); }
});

test('refuses an older restore Worker that cannot retain the active Durable Object class', () => {
  const folder = mkdtempSync(join(tmpdir(), 'excel-room-restore-'));
  try {
    mkdirSync(join(folder, 'server'));
    writeFileSync(join(folder, 'server/worker.ts'), 'export default {}');
    const current = { name: 'excel-reloaded', main: 'server/worker.ts', assets: {}, durable_objects: { bindings: [{ name: 'BATTLE_ROOMS', class_name: 'BattleRoom' }] } };
    assert.throws(() => restoreWorkerConfig(current, current, folder, 'dist'), /friend-capable/);
  } finally { rmSync(folder, { recursive: true, force: true }); }
});
