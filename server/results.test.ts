import { expect, it, vi } from 'vitest';
import { createRound, roundReducer } from '../src/game/round';
import { CONTENT_VERSION, SCORING_VERSION } from '../src/game/round-config';
import type { AcceptedResult } from '../src/shared/results-contract';
import { roundSubmission } from '../src/shared/results-contract';
import { cleanupResults, handleResultsRequest } from './results';
import { sqliteTestBinding } from './sqlite-test-binding';

const origin = 'https://excel.test';
const start = { mode: 'solo', durationMs: 90000, contentVersion: CONTENT_VERSION, scoringVersion: SCORING_VERSION };
const request = (path: string, body: unknown) => new Request(origin + path, { method: 'POST', headers: { Origin: origin, 'Content-Type': 'application/json' }, body: JSON.stringify(body) });

it('enforces daily capacity, rolls failed acceptance back, and retains the board after summary expiry', async () => {
  const db = sqliteTestBinding();
  const env = { ASSETS: { fetch: async () => new Response('game') }, RESULTS_DB: db, RESULTS_ENABLED: 'true', RESULTS_SECRET: 'test-secret-not-used-outside-tests-123456' };
  let now = 1_000_000;
  const clock = vi.spyOn(Date, 'now').mockImplementation(() => now);
  try {
    const counter = db.sqlite.prepare('INSERT INTO rate_windows(key,count,last_nonce,expires_at) VALUES(?,?,?,?)');
    counter.run('start:0', 2048, 'capped', 86_400_000);
    expect((await handleResultsRequest(request('/api/rounds', start), env)).status).toBe(429);
    db.sqlite.exec("DELETE FROM rate_windows WHERE key='start:0'");
    const { token } = await (await handleResultsRequest(request('/api/rounds', start), env)).json();
    now += 93000;
    const round = roundReducer(roundReducer(createRound({ random: () => 0 }), { type: 'start' }), { type: 'tick', elapsedMs: 90000 });
    const body = { token, round: roundSubmission(round) };
    counter.run('accepted:0', 1024, 'capped', 86_400_000);
    expect((await handleResultsRequest(request('/api/results', body), env)).status).toBe(503);
    expect(db.sqlite.prepare('SELECT accepted_at FROM result_tokens').get()!.accepted_at).toBe(null);
    db.sqlite.exec("DELETE FROM rate_windows WHERE key='accepted:0'; CREATE TRIGGER reject_summary BEFORE INSERT ON round_summaries BEGIN SELECT RAISE(ABORT,'test failure'); END;");
    expect((await handleResultsRequest(request('/api/results', body), env)).status).toBe(503);
    expect(db.sqlite.prepare('SELECT accepted_at FROM result_tokens').get()!.accepted_at).toBe(null);
    db.sqlite.exec('DROP TRIGGER reject_summary');
    const accepted = await (await handleResultsRequest(request('/api/results', body), env)).json();
    expect((await handleResultsRequest(request(`/api/results/${accepted.id}/name`, { initials: 'ABC', country: 'AU', capability: accepted.editCapability }), env)).status).toBe(200);
    expect((await handleResultsRequest(request('/api/results', { ...body, extra: true }), env)).status).toBe(409);
    now += 30 * 86_400_000 + 1;
    db.sqlite.prepare('INSERT INTO leaderboard(id,cohort,accepted_at,score) VALUES(?,?,?,?)').run('obsolete', 'old-scoring-version', now, 999);
    await cleanupResults(env);
    expect(db.sqlite.prepare('SELECT COUNT(*) AS n FROM round_summaries').get()!.n).toBe(0);
    expect(db.sqlite.prepare('SELECT COUNT(*) AS n FROM result_tokens').get()!.n).toBe(0);
    expect((await (await handleResultsRequest(new Request(origin + '/api/leaderboard'), env)).json()).entries).toHaveLength(1);
  } finally { clock.mockRestore(); db.sqlite.close(); }
});

it('issues eligibility, validates a completed round once and keeps an unnamed candidate out of the public board', async () => {
  let now = 1000000;
  const clock = vi.spyOn(Date, 'now').mockImplementation(() => now);
  const db = sqliteTestBinding();
  const env = { ASSETS: { fetch: async () => new Response('game') }, RESULTS_DB: db, RESULTS_ENABLED: 'true', RESULTS_SECRET: 'test-secret-not-used-outside-tests-123456' };
  try {
    const issued = await handleResultsRequest(request('/api/rounds', start), env);
    expect(issued.status).toBe(200);
    const { token } = await issued.json();
    const round = roundReducer(roundReducer(createRound({ random: () => 0 }), { type: 'start' }), { type: 'tick', elapsedMs: 90000 });
    const body = { token, round: roundSubmission(round) };
    expect((await handleResultsRequest(request('/api/results', body), env)).status).toBe(400);
    now += 93000;
    const accepted = await handleResultsRequest(request('/api/results', body), env);
    expect(accepted.status).toBe(200);
    const result = await accepted.json();
    expect(result.qualified).toBe(true);
    expect(result.editCapability).toHaveLength(64);
    expect(await (await handleResultsRequest(request('/api/results', body), env)).json()).toEqual(result);
    const board = await (await handleResultsRequest(new Request(origin + '/api/leaderboard'), env)).json();
    expect(board.entries).toEqual([]);
  } finally { clock.mockRestore(); db.sqlite.close(); }
});

it('rejects forged totals, foreign origins and oversized bodies without creating scores', async () => {
  const db = sqliteTestBinding();
  const env = { ASSETS: { fetch: async () => new Response('game') }, RESULTS_DB: db, RESULTS_ENABLED: 'true', RESULTS_SECRET: 'test-secret-not-used-outside-tests-123456' };
  let now = 1_000_000;
  const clock = vi.spyOn(Date, 'now').mockImplementation(() => now);
  try {
    const { token } = await (await handleResultsRequest(request('/api/rounds', start), env)).json();
    now += 93000;
    const round = roundReducer(roundReducer(createRound({ random: () => 0 }), { type: 'start' }), { type: 'tick', elapsedMs: 90000 });
    const forged = { ...roundSubmission(round), score: 999999999 };
    expect((await handleResultsRequest(request('/api/results', { token, round: forged }), env)).status).toBe(400);
    const foreign = new Request(origin + '/api/rounds', { method: 'POST', headers: { Origin: 'https://other.test', 'Content-Type': 'application/json' }, body: JSON.stringify(start) });
    expect((await handleResultsRequest(foreign, env)).status).toBe(403);
    expect((await handleResultsRequest(request('/api/rounds', { ...start, padding: 'x'.repeat(33000) }), env)).status).toBe(413);
    expect((await (await handleResultsRequest(new Request(origin + '/api/leaderboard'), env)).json()).entries).toHaveLength(0);
  } finally { clock.mockRestore(); db.sqlite.close(); }
});

it('requires a live private capability for permitted initials/country and supports protected full removal', async () => {
  const db = sqliteTestBinding();
  const env = { ASSETS: { fetch: async () => new Response('game') }, RESULTS_DB: db, RESULTS_ENABLED: 'true', RESULTS_SECRET: 'test-secret-not-used-outside-tests-123456' };
  let now = 1_000_000;
  const clock = vi.spyOn(Date, 'now').mockImplementation(() => now);
  try {
    const { token } = await (await handleResultsRequest(request('/api/rounds', start), env)).json();
    now += 93000;
    const round = roundReducer(roundReducer(createRound({ random: () => 0 }), { type: 'start' }), { type: 'tick', elapsedMs: 90000 });
    const body = { token, round: roundSubmission(round) };
    const accepted = await (await handleResultsRequest(request('/api/results', body), env)).json();
    const path = `/api/results/${accepted.id}/name`;
    expect((await handleResultsRequest(request(path, { initials: 'ABC', country: 'AU', capability: accepted.id }), env)).status).toBe(403);
    for (const [initials, country] of [['KKK', 'AU'], ['A1B', 'AU'], ['ßA', 'AU'], ['ABC', 'Australia']]) {
      expect((await handleResultsRequest(request(path, { initials, country, capability: accepted.editCapability }), env)).status).toBe(400);
    }
    const named = await handleResultsRequest(request(path, { initials: 'abc', country: 'AU', capability: accepted.editCapability }), env);
    expect(named.status).toBe(200);
    expect((await named.json()).entries).toEqual([{ id: accepted.id, score: 0, acceptedAt: now, initials: 'ABC', country: 'AU' }]);
    const board = await (await handleResultsRequest(new Request(origin + '/api/leaderboard'), env)).json();
    expect(board.entries[0]).toMatchObject({ initials: 'ABC', country: 'AU' });
    const { readFileSync } = await import('node:fs');
    const statements = readFileSync(new URL('./moderation.sql', import.meta.url), 'utf8').split(';').map(sql => sql.trim()).filter(Boolean);
    await db.batch(statements.map(sql => db.prepare(sql).bind(accepted.id, now)));
    expect((await (await handleResultsRequest(new Request(origin + '/api/leaderboard'), env)).json()).entries).toHaveLength(0);
    expect(db.sqlite.prepare('SELECT COUNT(*) AS n FROM round_summaries').get()!.n).toBe(0);
    expect((await handleResultsRequest(request(path, { initials: 'ABC', country: 'AU', capability: accepted.editCapability }), env)).status).toBe(410);
    expect((await (await handleResultsRequest(request('/api/results', body), env)).json()).qualified).toBe(false);
  } finally { clock.mockRestore(); db.sqlite.close(); }
});

it('caps eligibility per network window and expires unused tokens and naming access', async () => {
  const db = sqliteTestBinding();
  const env = { ASSETS: { fetch: async () => new Response('game') }, RESULTS_DB: db, RESULTS_ENABLED: 'true', RESULTS_SECRET: 'test-secret-not-used-outside-tests-123456' };
  let now = 1_000_000;
  const clock = vi.spyOn(Date, 'now').mockImplementation(() => now);
  try {
    let token = '';
    for (let i = 0; i < 8; i++) {
      const response = await handleResultsRequest(request('/api/rounds', start), env);
      expect(response.status).toBe(200);
      token = (await response.json()).token;
    }
    expect((await handleResultsRequest(request('/api/rounds', start), env)).status).toBe(429);
    const round = roundReducer(roundReducer(createRound({ random: () => 0 }), { type: 'start' }), { type: 'tick', elapsedMs: 90000 });
    now += 93000;
    const accepted = await (await handleResultsRequest(request('/api/results', { token, round: roundSubmission(round) }), env)).json();
    now += 15 * 60000 + 1;
    expect((await handleResultsRequest(request(`/api/results/${accepted.id}/name`, { initials: 'ABC', country: 'US', capability: accepted.editCapability }), env)).status).toBe(410);
    const { token: expired } = await (await handleResultsRequest(request('/api/rounds', start), env)).json();
    now += 15 * 60000 + 1;
    expect((await handleResultsRequest(request('/api/results', { token: expired, round: roundSubmission(round) }), env)).status).toBe(410);
  } finally { clock.mockRestore(); db.sqlite.close(); }
});

it('bounds the board to100 with stable ties and keeps solo assets independent of results failure', async () => {
  const db = sqliteTestBinding();
  const env = { ASSETS: { fetch: async () => new Response('game') }, RESULTS_DB: db, RESULTS_ENABLED: 'true', RESULTS_SECRET: 'test-secret-not-used-outside-tests-123456' };
  let now = 1_000_000;
  const clock = vi.spyOn(Date, 'now').mockImplementation(() => now);
  try {
    const { RESULTS_COHORT } = await import('../src/shared/results-contract');
    const seed = db.sqlite.prepare("INSERT INTO leaderboard(id,cohort,accepted_at,score,initials,country) VALUES(?,?,?,?,'ABC','AU')");
    for (let i = 0; i < 100; i++) seed.run(`seed-${i.toString().padStart(3, '0')}`, RESULTS_COHORT, now + i, 0);
    const { token } = await (await handleResultsRequest(request('/api/rounds', start), env)).json();
    now += 93000;
    const round = roundReducer(roundReducer(createRound({ random: () => 0 }), { type: 'start' }), { type: 'tick', elapsedMs: 90000 });
    const response = await (await handleResultsRequest(request('/api/results', { token, round: roundSubmission(round) }), env)).json();
    expect(response.qualified).toBe(false);
    const board = await (await handleResultsRequest(new Request(origin + '/api/leaderboard'), env)).json();
    expect(board.entries).toHaveLength(100);
    expect(board.entries[0].id).toBe('seed-000');
    expect(board.entries[99].id).toBe('seed-099');
    expect((await handleResultsRequest(new Request(origin), { ...env, RESULTS_ENABLED: 'false' })).status).toBe(200);
    expect((await handleResultsRequest(request('/api/rounds', start), { ...env, RESULTS_DB: undefined })).status).toBe(503);
    db.sqlite.exec('DROP TABLE result_tokens');
    expect((await handleResultsRequest(request('/api/rounds', start), env)).status).toBe(503);
    expect(await (await handleResultsRequest(new Request(origin), env)).text()).toBe('game');
  } finally { clock.mockRestore(); db.sqlite.close(); }
});

it('accepts real mixed inputs and progressive rewards while recomputing their score', async () => {
  const db = sqliteTestBinding();
  const env = { ASSETS: { fetch: async () => new Response('game') }, RESULTS_DB: db, RESULTS_ENABLED: 'true', RESULTS_SECRET: 'test-secret-not-used-outside-tests-123456' };
  let now = 1000000;
  const clock = vi.spyOn(Date, 'now').mockImplementation(() => now);
  try {
    const { token } = await (await handleResultsRequest(request('/api/rounds', start), env)).json();
    let round = roundReducer(createRound({ random: () => 0, themedRunChance: 0 }), { type: 'start' });
    const physical = (code: string) => ({ Control: 'ControlLeft', Shift: 'ShiftLeft', Alt: 'AltLeft' })[code] ?? code;
    const release = () => { for (const code of [...round.heldCodes]) round = roundReducer(round, { type: 'keyUp', code }); };
    for (let completion = 0; completion < 33; completion++) {
      if (completion === 6) round = roundReducer(round, { type: 'tick', elapsedMs: round.promptRemainingMs });
      if (completion === 7) {
        round = roundReducer(round, { type: 'keyDown', code: 'Unidentified' });
        release();
      }
      round = roundReducer(round, { type: 'tick', elapsedMs: 173.7891 });
      const prompt = round.prompt;
      if (prompt.kind === 'chord') {
        for (const key of prompt.keys) round = roundReducer(round, { type: 'keyDown', code: physical(key.code) });
      } else {
        for (const key of prompt.keys) {
          for (const code of key.chord ?? [key.code]) round = roundReducer(round, { type: 'keyDown', code: physical(code), key: key.character });
          release();
        }
      }
      expect(round.phase).toBe('success');
      release();
      round = roundReducer(round, { type: 'tick', elapsedMs: 1100 });
    }
    expect(round.awards.filter(award => award.kind === 'streak').map(award => award.bonus)).toEqual([50000, 100000, 150000]);
    round = roundReducer(round, { type: 'tick', elapsedMs: round.roundRemainingMs });
    now += 93000;
    const forged = roundSubmission(round);
    forged.prompts = forged.prompts.map((prompt, index) => index === 9 ? { ...prompt, streakBonus: 50000 } : prompt);
    expect((await handleResultsRequest(request('/api/results', { token, round: forged }), env)).status).toBe(400);
    const result = await handleResultsRequest(request('/api/results', { token, round: roundSubmission(round) }), env);
    expect(result.status).toBe(200);
    expect((await result.json()).score).toBe(round.score);
  } finally { clock.mockRestore(); db.sqlite.close(); }
});

it('identifies the failed runtime gate without disclosing configuration values or querying D1', async () => {
  const secret = 'private-test-secret-never-return-this-value';
  const database = { prepare: vi.fn(() => { throw new Error('must not query'); }), batch: vi.fn() };
  const configured = { ASSETS: { fetch: async () => new Response('game') }, RESULTS_ENABLED: 'true', RESULTS_DB: database, RESULTS_SECRET: secret };
  const cases = [
    { override: { RESULTS_ENABLED: 'false' }, code: 'RESULTS_DISABLED' },
    { override: { RESULTS_DB: undefined }, code: 'RESULTS_DATABASE_UNBOUND' },
    { override: { RESULTS_SECRET: undefined }, code: 'RESULTS_SIGNING_UNAVAILABLE' },
    { override: { RESULTS_SECRET: 'short-private-value' }, code: 'RESULTS_SIGNING_UNAVAILABLE' },
  ];
  for (const { override, code } of cases) {
    const env = { ...configured, ...override };
    for (const path of ['/api/leaderboard', '/api/benchmarks']) {
      const response = await handleResultsRequest(new Request(origin + path), env);
      expect(response.status).toBe(503);
      expect(response.headers.get('Cache-Control')).toBe('no-store');
      expect(await response.json()).toEqual({ error: 'Shared results unavailable. Solo play is ready.', code });
    }
    expect(await (await handleResultsRequest(new Request(origin + '/'), env)).text()).toBe('game');
  }
  expect(database.prepare).not.toHaveBeenCalled();
  expect(database.batch).not.toHaveBeenCalled();
});

function scoredRound() {
  let round = roundReducer(createRound({ random: () => 0, themedRunChance: 0 }), { type: 'start' });
  for (const key of round.prompt.keys) {
    for (const code of key.chord ?? [key.code]) round = roundReducer(round, { type: 'keyDown', code: ({ Control: 'ControlLeft', Shift: 'ShiftLeft', Alt: 'AltLeft' })[code] ?? code, key: key.character });
  }
  round = roundReducer(round, { type: 'tick', elapsedMs: 90000 });
  expect(round.score).toBe(20000);
  return roundSubmission(round);
}

it('retains every named place until publication and ignores legacy unnamed candidates', async () => {
  const db = sqliteTestBinding();
  const env = { ASSETS: { fetch: async () => new Response('game') }, RESULTS_DB: db, RESULTS_ENABLED: 'true', RESULTS_SECRET: 'test-secret-not-used-outside-tests-123456' };
  let now = 1000000;
  const clock = vi.spyOn(Date, 'now').mockImplementation(() => now);
  try {
    const { RESULTS_COHORT } = await import('../src/shared/results-contract');
    const seed = db.sqlite.prepare("INSERT INTO leaderboard(id,cohort,accepted_at,score,initials,country) VALUES(?,?,?,0,'ABC','AU')");
    for (let i = 0; i < 100; i++) seed.run(`seed-${String(i).padStart(3, '0')}`, RESULTS_COHORT, now + i);
    const { token } = await (await handleResultsRequest(request('/api/rounds', start), env)).json();
    db.sqlite.prepare('INSERT INTO leaderboard(id,cohort,accepted_at,score) VALUES(?,?,?,999999)').run('legacy', RESULTS_COHORT, now);
    now += 93000;
    const accepted = await (await handleResultsRequest(request('/api/results', { token, round: scoredRound() }), env)).json();
    expect(accepted.qualified).toBe(true);
    const board = async () => (await (await handleResultsRequest(new Request(origin + '/api/leaderboard'), env)).json()).entries;
    expect((await board()).map((row: { id: string }) => row.id)).toEqual(Array.from({ length: 100 }, (_, i) => `seed-${String(i).padStart(3, '0')}`));
    db.sqlite.exec("CREATE TRIGGER reject_publication BEFORE INSERT ON leaderboard BEGIN SELECT RAISE(ABORT,'test failure'); END;");
    expect((await handleResultsRequest(request(`/api/results/${accepted.id}/name`, { initials: 'NEW', country: 'AU', capability: accepted.editCapability }), env)).status).toBe(503);
    expect((await board()).map((row: { id: string }) => row.id)).toEqual(Array.from({ length: 100 }, (_, i) => `seed-${String(i).padStart(3, '0')}`));
    db.sqlite.exec('DROP TRIGGER reject_publication');
    const published = await handleResultsRequest(request(`/api/results/${accepted.id}/name`, { initials: 'NEW', country: 'AU', capability: accepted.editCapability }), env);
    expect(published.status).toBe(200);
    expect((await board())[0]).toMatchObject({ id: accepted.id, initials: 'NEW' });
    expect((await board()).at(-1).id).toBe('seed-098');
    expect((await handleResultsRequest(request(`/api/results/${accepted.id}/name`, { initials: 'OLD', country: 'GB', capability: accepted.editCapability }), env)).status).toBe(409);
    expect((await board())[0]).toMatchObject({ id: accepted.id, initials: 'NEW', country: 'AU' });
    expect(db.sqlite.prepare('SELECT COUNT(*) AS n FROM round_summaries').get()!.n).toBe(1);
  } finally { clock.mockRestore(); db.sqlite.close(); }
});

it('serializes competing publications with stable ties and preserves both anonymous summaries', async () => {
  const db = sqliteTestBinding();
  const env = { ASSETS: { fetch: async () => new Response('game') }, RESULTS_DB: db, RESULTS_ENABLED: 'true', RESULTS_SECRET: 'test-secret-not-used-outside-tests-123456' };
  let now = 1000000;
  const clock = vi.spyOn(Date, 'now').mockImplementation(() => now);
  try {
    const { RESULTS_COHORT } = await import('../src/shared/results-contract');
    const seed = db.sqlite.prepare("INSERT INTO leaderboard(id,cohort,accepted_at,score,initials,country) VALUES(?,?,?,?,'ABC','AU')");
    for (let i = 0; i < 100; i++) seed.run(`seed-${i}`, RESULTS_COHORT, now, i < 99 ? 20000 : 0);
    const tokens = [];
    for (let i = 0; i < 2; i++) tokens.push((await (await handleResultsRequest(request('/api/rounds', start), env)).json()).token);
    now += 93000;
    const candidates: AcceptedResult[] = [];
    for (const token of tokens) candidates.push(await (await handleResultsRequest(request('/api/results', { token, round: scoredRound() }), env)).json());
    expect(candidates.every(candidate => candidate.qualified)).toBe(true);
    candidates.sort((a, b) => a.id.localeCompare(b.id));
    const name = (candidate: typeof candidates[number]) => handleResultsRequest(request(`/api/results/${candidate.id}/name`, { initials: 'NEW', country: 'AU', capability: candidate.editCapability }), env);
    const responses = await Promise.all(candidates.map(name));
    expect(responses.every(response => [200, 410].includes(response.status))).toBe(true);
    const board = (await (await handleResultsRequest(new Request(origin + '/api/leaderboard'), env)).json()).entries;
    expect(board).toHaveLength(100);
    expect(board.some((entry: { id: string }) => entry.id === candidates[0].id)).toBe(true);
    expect(board.some((entry: { id: string }) => entry.id === candidates[1].id)).toBe(false);
    expect((await name(candidates[0])).status).toBe(200);
    expect((await name(candidates[1])).status).toBe(410);
    expect(db.sqlite.prepare('SELECT COUNT(*) AS n FROM round_summaries').get()!.n).toBe(2);
  } finally { clock.mockRestore(); db.sqlite.close(); }
});

it('rejects the retired tab-navigation content version while accepting the current catalogue', async () => {
  const db = sqliteTestBinding();
  const env = { ASSETS: { fetch: async () => new Response('game') }, RESULTS_DB: db, RESULTS_ENABLED: 'true', RESULTS_SECRET: 'test-secret-not-used-outside-tests-123456' };
  try {
    expect((await handleResultsRequest(request('/api/rounds', { ...start, contentVersion: 'finance-55-v1' }), env)).status).toBe(400);
    expect((await handleResultsRequest(request('/api/rounds', start), env)).status).toBe(200);
  } finally { db.sqlite.close(); }
});
