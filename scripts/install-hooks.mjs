import { execFileSync } from 'node:child_process';
if (!process.env.CI) {
  try {
    execFileSync('git', ['rev-parse', '--git-dir'], { stdio: 'ignore' });
    let existing = '';
    try { existing = execFileSync('git', ['config', '--get', 'core.hooksPath'], { encoding: 'utf8' }).trim(); } catch {}
    if (existing && existing !== '.githooks') console.log('Existing Git hooks preserved. Add node scripts/check-repository.mjs --staged to your pre-commit hook.');
    else { execFileSync('git', ['config', '--local', 'core.hooksPath', '.githooks']); console.log('Installed repository hygiene pre-commit hook.'); }
  } catch { console.log('No writable Git checkout; CI still enforces repository hygiene.'); }
}
