import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { mkdtempSync, mkdirSync, readFileSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

test('Git rejects an oversized staged checkpoint even if its working copy is short', () => {
  const folder = mkdtempSync(join(tmpdir(), 'excel-commit-'));
  const write = (path, text) => { mkdirSync(join(folder, path, '..'), { recursive: true }); writeFileSync(join(folder, path), text); };
  const git = (...args) => execFileSync('git', args, { cwd: folder, stdio: 'pipe' });
  try {
    git('init', '-q'); git('config', 'user.email', 'test@example.invalid'); git('config', 'user.name', 'Test');
    write('scripts/check-repository.mjs', readFileSync(new URL('./check-repository.mjs', import.meta.url)));
    write('.githooks/pre-commit', readFileSync(new URL('../.githooks/pre-commit', import.meta.url)));
    execFileSync('chmod', ['+x', join(folder, '.githooks/pre-commit')]);
    git('config', 'core.hooksPath', '.githooks');
    for (const file of ['index.html', 'DESCRIPTION.txt', 'DEVELOPMENT.txt', 'GLOSSARY.md', 'WORKING_RULES.txt', 'docs/WORKFLOW.txt', 'docs/PUBLISHING.txt', 'docs/evidence/release.json', 'docs/evidence/shortcut-research.json', 'docs/evidence/windows-edge-input-check.json', 'docs/reference/prototype.html', 'docs/reference/accepted-prototype.png']) write(file, 'fixture');
    const checkpoint = '.scratch/excel-arcade/CHECKPOINT.md';
    write(checkpoint, 'Ready.'); git('add', '.'); git('commit', '-qm', 'Initial');
    write(checkpoint, 'x'.repeat(2001)); git('add', checkpoint); write(checkpoint, 'Ready.');
    const result = spawnSync('git', ['commit', '-qm', 'Must fail'], { cwd: folder, encoding: 'utf8' });
    assert.notEqual(result.status, 0);
    assert.match(result.stderr, /Keep the checkpoint below 2000/);
    assert.equal(git('rev-list', '--count', 'HEAD').toString().trim(), '1');
  } finally { rmSync(folder, { recursive: true, force: true }); }
});
