import { test } from 'node:test';
import assert from 'node:assert/strict';
import { documentationOnly, canPublish } from './release-scope.mjs';

test('only known documentation paths bypass runtime publication, across the complete push', () => {
  assert.equal(documentationOnly(['docs/setup/09.txt', '.scratch/f/session.json', 'DESCRIPTION.txt']), true);
  for (const path of ['src/App.tsx', 'server/worker.ts', 'wrangler.jsonc', 'package-lock.json', '.github/workflows/check.yml', 'scripts/smoke-friend.mjs']) {
    assert.equal(documentationOnly(['docs/evidence/release.json', path]), false);
  }
  assert.equal(documentationOnly([]), false);
});

test('a later documentation commit does not strand a checked runtime release', () => {
  assert.equal(canPublish('code', 'code', []), true);
  assert.equal(canPublish('code', 'docs', ['.scratch/excel-arcade/CHECKPOINT.md']), true);
  assert.equal(canPublish('code', 'newcode', ['src/styles.css']), false);
  assert.equal(canPublish('code', 'unknown', []), false);
});
