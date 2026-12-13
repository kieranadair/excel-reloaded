import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, relative, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const manifestName = 'release.json';

function inventory(directory) {
  const files = [];
  function visit(folder) {
    for (const entry of readdirSync(folder, { withFileTypes: true })) {
      const path = join(folder, entry.name);
      assert.ok(!entry.isSymbolicLink(), 'Release cannot contain symlinks');
      if (entry.isDirectory()) visit(path);
      else {
        const name = relative(directory, path).replaceAll('\\', '/');
        if (name === manifestName) continue;
        assert.ok(entry.isFile(), 'Release entries must be regular files');
        const bytes = readFileSync(path);
        assert.ok(bytes.length <= 25 * 1024 * 1024, `Asset exceeds Free static limit: ${name}`);
        files.push({ path: name, bytes: bytes.length, sha256: createHash('sha256').update(bytes).digest('hex') });
      }
    }
  }
  visit(directory);
  assert.ok(files.reduce((total, file) => total + file.bytes, 0) <= 100 * 1024 * 1024, 'Static release exceeds bounded artifact budget');
  assert.ok(files.length <= 20_000, 'Release exceeds Free asset count');
  assert.ok(files.some(file => file.path === 'index.html'), 'Missing game entry');
  return files.sort((a, b) => a.path.localeCompare(b.path, 'en'));
}

export function prepareRelease(directory, sourceCommit, workflowRunId) {
  assert.match(sourceCommit, /^[a-f0-9]{40}$/);
  assert.match(workflowRunId, /^\d+$/);
  const manifest = { schemaVersion: 1, sourceCommit, workflowRunId, files: inventory(directory) };
  writeFileSync(join(directory, manifestName), JSON.stringify(manifest, null, 2) + '\n');
  return manifest;
}

export function verifyRelease(directory, expectedSource, expectedRun) {
  assert.match(expectedSource, /^[a-f0-9]{40}$/);
  assert.match(expectedRun, /^\d+$/);
  const manifest = JSON.parse(readFileSync(join(directory, manifestName), 'utf8'));
  assert.equal(manifest.schemaVersion, 1, 'Unsupported release manifest');
  assert.equal(manifest.sourceCommit, expectedSource, 'Release differs from checked source');
  assert.equal(manifest.workflowRunId, expectedRun, 'Release differs from checked run');
  assert.deepEqual(inventory(directory), manifest.files, 'Artifact files differ from checked release');
  return manifest;
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  const directory = resolve(process.argv[3] ?? 'dist');
  if (process.argv[2] === 'prepare') {
    assert.equal(execFileSync('git', ['status', '--porcelain'], { encoding: 'utf8' }).trim(), '', 'Commit source before preparing a deployable release');
    const source = execFileSync('git', ['rev-parse', 'HEAD'], { encoding: 'utf8' }).trim();
    assert.equal(source, process.env.GITHUB_SHA, 'Checkout differs from checked workflow source');
    prepareRelease(directory, source, process.env.GITHUB_RUN_ID ?? '');
  } else {
    assert.equal(process.argv[2], 'verify', 'Use prepare or verify');
    verifyRelease(directory, process.env.EXPECTED_SOURCE_SHA ?? '', process.env.EXPECTED_RUN_ID ?? '');
  }
  console.log('Checked static release identity and asset integrity passed.');
}
