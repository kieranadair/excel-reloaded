import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { extname, relative, resolve, sep } from 'node:path';

const directory = resolve(process.argv[2] ?? 'dist');
const mount = `/${(process.argv[3] ?? '').replace(/^\/+|\/+$/g, '')}`.replace(/\/?$/, '/');
const origin = 'https://static.invalid';
const root = new URL(mount, origin);
const files = [];
function collect(folder) {
  for (const entry of readdirSync(folder, { withFileTypes: true })) {
    const path = resolve(folder, entry.name);
    if (entry.isDirectory()) collect(path);
    else files.push(path);
  }
}
collect(directory);
const textFiles = files.filter(file => ['.html', '.js', '.css'].includes(extname(file)));
const runtimeFiles = textFiles.filter(file => !file.includes(`${sep}audio${sep}`));
let references = 0;
let workers = 0;
let audio = 0;

function verifyReference(reference, referringFile) {
  if (/^(?:data:|#)/.test(reference)) return;
  assert.ok(!/^(?:https?:)?\/\//.test(reference), `External runtime asset in ${relative(directory, referringFile)}`);
  const from = new URL(relative(directory, referringFile).split(sep).join('/'), root);
  const url = new URL(reference, from);
  assert.equal(url.origin, origin);
  assert.ok(url.pathname.startsWith(root.pathname), `Asset escapes deployment prefix: ${reference}`);
  const path = resolve(directory, decodeURIComponent(url.pathname.slice(root.pathname.length)));
  assert.ok(path.startsWith(directory + sep), `Asset escapes build directory: ${reference}`);
  assert.ok(existsSync(path) && statSync(path).isFile(), `Missing ${reference} from ${relative(directory, referringFile)}`);
  references += 1;
}

for (const file of runtimeFiles) {
  const text = readFileSync(file, 'utf8');
  assert.ok(!/\/(?:workspace|tmp|home\/agent)\/|codex-remote-attachments|git\.chatgpt-team\.site|\.chatgpt\.site|https?:\/\/(?:localhost|127\.0\.0\.1)/.test(text), `Environment dependency in ${relative(directory, file)}`);
  assert.ok(!/-----BEGIN [A-Z ]*PRIVATE KEY-----|ghp_[A-Za-z0-9]{20,}|github_pat_[A-Za-z0-9_]{20,}/.test(text), `Credential signature in ${relative(directory, file)}`);
  if (extname(file) === '.html') {
    for (const match of text.matchAll(/(?:src|href)=["']([^"']+)["']/g)) verifyReference(match[1], file);
  }
  if (extname(file) === '.css') {
    for (const match of text.matchAll(/url\(["']?([^)'"\s]+)["']?\)/g)) verifyReference(match[1], file);
  }
  if (extname(file) === '.js') {
    for (const pattern of [/\b(?:from|import)\s*["']((?:\.{1,2}\/|\/)[^"']+)["']/g, /import\(\s*["']([^"']+)["']\s*\)/g, /new URL\(\s*["']([^"']+)["']\s*,\s*import\.meta\.url\)/g]) {
      for (const match of text.matchAll(pattern)) {
        verifyReference(match[1], file);
        if (match[1].includes('background-worker-')) workers += 1;
      }
    }
    for (const match of text.matchAll(/["']([^"']*assets\/[^"']+\.(?:png|webp|svg|jpe?g))["']/g)) {
      verifyReference(match[1], resolve(directory, 'index.html'));
    }
    for (const match of text.matchAll(/["']([^"']*audio\/[^"']+\.(?:mp3|ogg|wav))["']/g)) {
      verifyReference(match[1], resolve(directory, 'index.html'));
      audio += 1;
    }
  }
}
const catalogPath = resolve(directory, 'audio/music-library.json');
if (existsSync(catalogPath)) {
  const catalog = JSON.parse(readFileSync(catalogPath, 'utf8'));
  assert.equal(catalog.failures.length, 0, 'Music library has unresolved downloads');
  assert.equal(catalog.downloaded.length, catalog.requestedUniqueTracks);
  assert.equal(new Set(catalog.downloaded.map(track => track.id)).size, catalog.downloaded.length);
  for (const track of catalog.downloaded) {
    verifyReference(`./audio/${track.file}`, resolve(directory, 'index.html'));
    verifyReference(`./audio/${track.sourceRecord}`, resolve(directory, 'index.html'));
    assert.equal(statSync(resolve(directory, 'audio', track.file)).size, track.bytes, 'Music size differs from source record');
    const sourceRecord = JSON.parse(readFileSync(resolve(directory, 'audio', track.sourceRecord), 'utf8'));
    verifyReference(`./audio/${sourceRecord.licenseSnapshot}`, resolve(directory, 'index.html'));
    audio += 1;
  }
  verifyReference('./audio/acid-breaks-471277.mp3', resolve(directory, 'index.html'));
  audio += 1;
}
assert.ok(existsSync(resolve(directory, 'index.html')), 'Missing game entry');
assert.ok(workers > 0, 'Background worker reference was not audited');
assert.ok(audio > 0, 'Music reference was not audited');
assert.ok(statSync(resolve(directory, 'audio/acid-breaks-471277.mp3')).size > 0, 'Empty music asset');
assert.ok(existsSync(resolve(directory, 'audio/acid-breaks-471277.source.json')), 'Missing music provenance');
console.log(JSON.stringify({ directory, mount, files: files.length, runtimeFiles: runtimeFiles.length, references, workers, audio, status: 'passed', method: 'offline artifact and URL-resolution audit; no browser or HTTP execution' }));
