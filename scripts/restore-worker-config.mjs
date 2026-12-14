import assert from 'node:assert/strict';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve, sep } from 'node:path';
import { pathToFileURL } from 'node:url';

export function restoreWorkerConfig(current, previous, sourceRoot, assetsRoot) {
  assert.equal(previous.name, current.name, 'Restore must target the same Worker name');
  const result = { ...current, assets: { ...current.assets, directory: resolve(assetsRoot) } };
  if (previous.main) {
    const main = resolve(sourceRoot, previous.main);
    assert.ok(main.startsWith(resolve(sourceRoot) + sep) && existsSync(main), 'Checked Worker source missing or outside checkout');
    result.main = main;
    result.compatibility_date = previous.compatibility_date;
  } else {
    delete result.main;
    delete result.triggers;
    result.vars = { ...current.vars, RESULTS_ENABLED: 'false' };
  }
  return result;
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  const root = resolve('.tmp/restore-source');
  const current = JSON.parse(readFileSync('wrangler.jsonc', 'utf8'));
  const previous = JSON.parse(readFileSync(join(root, 'wrangler.jsonc'), 'utf8'));
  const target = resolve('.tmp/restore-config');
  mkdirSync(target, { recursive: true });
  writeFileSync(join(target, 'wrangler.json'), JSON.stringify(restoreWorkerConfig(current, previous, root, 'dist'), null, 2));
  console.log('Selected checked Worker code while retaining current resource targets.');
}
