import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

function filesIn(directory) {
  if (!existsSync(directory)) return [];
  return readdirSync(directory, { withFileTypes: true }).flatMap(entry => {
    const path = join(directory, entry.name);
    return entry.isDirectory() ? filesIn(path) : [path];
  });
}

const scratch = filesIn('.scratch');
const checkpoint = '.scratch/excel-arcade/CHECKPOINT.md';
if (process.argv.includes('--scratch-report')) {
  console.log(JSON.stringify({ checkpoint, scratchFiles: scratch }, null, 2));
  process.exit(0);
}

for (const file of [...filesIn('src'), ...filesIn('public'), ...filesIn('scripts')]) {
  assert.ok(!/\.md$/i.test(file), `Application documentation belongs in docs/: ${file}`);
  assert.ok(!/(?:^|\/)[^/]*(?:-lab(?:[.\/-]|$)|scratchpad|checkpoint)[^/]*$/i.test(file), `Temporary work belongs in .tmp/ or active scratch: ${file}`);
}
const rootHtml = readdirSync('.').filter(file => file.endsWith('.html'));
assert.deepEqual(rootHtml, ['index.html'], 'Only the production game entry belongs at the root');
const checkpointText = process.argv.includes('--staged')
  ? execFileSync('git', ['show', `:${checkpoint}`], { encoding: 'utf8' }) : readFileSync(checkpoint, 'utf8');
assert.ok(checkpointText.length <= 2000, 'Keep the checkpoint below 2000 characters; disclose references in docs/');
for (const file of scratch) {
  if (file === checkpoint) continue;
  const feature = file.split('/')[1];
  const manifest = `.scratch/${feature}/session.json`;
  assert.ok(existsSync(manifest), `Scratch feature needs an active session.json: ${feature}`);
  const session = JSON.parse(readFileSync(manifest, 'utf8'));
  assert.equal(session.status, 'active', `Capture durable facts, then purge completed scratch: ${feature}`);
  assert.ok(typeof session.purpose === 'string' && session.purpose.trim(), `Scratch purpose missing: ${feature}`);
}
for (const file of [
  'DESCRIPTION.txt', 'DEVELOPMENT.txt', 'GLOSSARY.md', 'WORKING_RULES.txt',
  'docs/WORKFLOW.txt', 'docs/PUBLISHING.txt', 'docs/evidence/release.json',
  'docs/evidence/shortcut-research.json', 'docs/evidence/windows-edge-input-check.json',
  'docs/reference/prototype.html', 'docs/reference/accepted-prototype.png',
]) assert.ok(existsSync(file), `Missing durable project reference: ${file}`);
console.log('Repository hygiene passed: production entry, documentation boundaries, compact checkpoint and active scratch lifecycle.');
