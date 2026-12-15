import { test } from 'node:test';
import assert from 'node:assert/strict';
import { smokeTarget } from './smoke-friend.mjs';

test('live smoke requires explicit target and opt-in before any network request', () => {
  for (const args of [[], ['--url', 'https://game.example'], ['--url', 'http://game.example', '--confirm-live'], ['--url', 'https://secret@game.example', '--confirm-live'], ['--url', 'https://game.example/#battle=private', '--confirm-live']]) assert.throws(() => smokeTarget(args));
  assert.equal(smokeTarget(['--url', 'https://game.example', '--confirm-live']), 'https://game.example');
  assert.equal(smokeTarget(['--url', 'http://localhost:8787', '--confirm-live']), 'http://localhost:8787');
});
