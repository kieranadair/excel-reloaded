import { execFileSync } from 'node:child_process';
import { appendFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const rootDocs = new Set(['AGENTS.md', 'DESCRIPTION.txt', 'DEVELOPMENT.txt', 'WORKING_RULES.txt', 'GLOSSARY.md', 'README.md', 'README.txt']);
export function documentationOnly(paths) {
  return paths.length > 0 && paths.every(path => rootDocs.has(path) || path.startsWith('docs/') || path.startsWith('.scratch/'));
}
export function canPublish(source, head, changedPaths) {
  return source === head || documentationOnly(changedPaths);
}
function changedPaths(before, after) {
  for (const sha of [before, after]) {
    if (!/^[a-f0-9]{40}$/.test(sha) || /^0+$/.test(sha)) throw new Error('Unknown revision');
    try { execFileSync('git', ['cat-file', '-e', `${sha}^{commit}`], { stdio: 'ignore' }); }
    catch { execFileSync('git', ['fetch', '--no-tags', '--depth=1', 'origin', sha], { stdio: 'ignore' }); }
  }
  return execFileSync('git', ['diff', '--name-only', '--no-renames', '-z', before, after], { encoding: 'utf8' }).split('\0').filter(Boolean);
}
if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  const publishing = process.argv[2] === 'can-publish';
  let value = !publishing;
  try {
    const source = publishing ? process.env.SOURCE_SHA : process.env.BEFORE_SHA;
    const head = publishing ? process.env.MAIN_SHA : process.env.GITHUB_SHA;
    if (![source, head].every(sha => typeof sha === 'string' && /^[a-f0-9]{40}$/.test(sha) && !/^0+$/.test(sha))) throw new Error('Unknown revision');
    const paths = source === head && publishing ? [] : changedPaths(source, head);
    value = publishing ? canPublish(source, head, paths) : !documentationOnly(paths);
  } catch { console.log(publishing ? 'Cannot confirm current main; skipping publication.' : 'Unknown change range; running full runtime checks.'); }
  const key = publishing ? 'current' : 'runtime';
  if (process.env.GITHUB_OUTPUT) appendFileSync(process.env.GITHUB_OUTPUT, `${key}=${value}\n`);
  console.log(`${key}=${value}`);
}
