import { readBenchmarks } from './benchmarks';
import type { D1PreparedStatement } from '@cloudflare/workers-types';
import { CONTENT_VERSION, SCORING_VERSION } from '../src/game/round-config';
import { RESULTS_BODY_LIMIT, RESULTS_COHORT, RESULTS_DURATION_MS, type AcceptedResult, type BoardEntry } from '../src/shared/results-contract';
import { isCountryCode } from '../src/shared/countries';
import { digest, randomToken, signature, validSignature } from './crypto';
import { normalizeInitials } from '../src/shared/initials';
import { resultsLimits, type ResultsEnv } from './env';
import { validateRound } from './validate-round';

type Database = NonNullable<ResultsEnv['RESULTS_DB']>;
interface TokenRow {
  token_hash: string; result_id: string; started_at: number; expires_at: number;
  accepted_at: number | null; payload_hash: string | null; score: number | null;
  qualified: number; removed: number; name_attempts: number;
}
class HttpError extends Error {
  constructor(readonly status: number, message: string) { super(message); }
}
const higherRankedNames = `SELECT COUNT(*) FROM leaderboard b WHERE b.cohort=? AND b.initials IS NOT NULL AND b.country IS NOT NULL
  AND (b.score>candidate.score OR (b.score=candidate.score AND (b.accepted_at<candidate.accepted_at
  OR (b.accepted_at=candidate.accepted_at AND b.id<candidate.result_id))))`;
const dayMs = 86_400_000;
const json = (body: unknown, status = 200, cache = 'no-store') => Response.json(body, { status, headers: { 'Cache-Control': cache, 'X-Content-Type-Options': 'nosniff' } });

async function readBody(request: Request) {
  if (request.headers.get('Content-Type')?.split(';')[0].trim() !== 'application/json') throw new HttpError(415, 'Use JSON');
  const reader = request.body?.getReader();
  if (!reader) throw new HttpError(400, 'Missing request');
  const chunks: Uint8Array[] = [];
  let size = 0;
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.byteLength;
    if (size > RESULTS_BODY_LIMIT) { await reader.cancel(); throw new HttpError(413, 'Request too large'); }
    chunks.push(value);
  }
  const bytes = new Uint8Array(size);
  let offset = 0;
  for (const chunk of chunks) { bytes.set(chunk, offset); offset += chunk.byteLength; }
  const text = new TextDecoder().decode(bytes);
  try {
    const value: unknown = JSON.parse(text);
    if (!value || typeof value !== 'object' || Array.isArray(value)) throw new Error();
    return { value: value as Record<string, unknown>, text };
  } catch { throw new HttpError(400, 'Invalid JSON'); }
}

function reserve(db: Database, key: string, limit: number, expiresAt: number, nonce: string, parent: string | null = null): D1PreparedStatement {
  return db.prepare(`INSERT INTO rate_windows(key,count,last_nonce,expires_at)
    SELECT ?,1,?,? WHERE ? IS NULL OR EXISTS(SELECT 1 FROM rate_windows WHERE key=? AND last_nonce=?)
    ON CONFLICT(key) DO UPDATE SET count=count+1,last_nonce=excluded.last_nonce WHERE count<?`)
    .bind(key, nonce, expiresAt, parent, parent, nonce, limit);
}

function cleanupStatements(db: Database, now: number) {
  return [
    db.prepare('DELETE FROM leaderboard WHERE id IN(SELECT id FROM leaderboard WHERE cohort<>? OR initials IS NULL OR country IS NULL LIMIT ?)').bind(RESULTS_COHORT, resultsLimits.cleanupBatch),
    db.prepare('DELETE FROM result_tokens WHERE token_hash IN(SELECT token_hash FROM result_tokens WHERE expires_at<? LIMIT ?)').bind(now, resultsLimits.cleanupBatch),
    db.prepare('DELETE FROM removed_results WHERE id IN(SELECT id FROM removed_results WHERE removed_at<? LIMIT ?)').bind(now - resultsLimits.replayLifetimeMs, resultsLimits.cleanupBatch),
    db.prepare('DELETE FROM rate_windows WHERE key IN(SELECT key FROM rate_windows WHERE expires_at<? LIMIT ?)').bind(now, resultsLimits.cleanupBatch),
    db.prepare('DELETE FROM round_summaries WHERE id IN(SELECT id FROM round_summaries WHERE accepted_at<? LIMIT ?)').bind(now - resultsLimits.summaryLifetimeMs, resultsLimits.cleanupBatch),
  ];
}

async function startRound(request: Request, db: Database, secret: string, value: Record<string, unknown>, now: number) {
  if (value.mode !== 'solo' || value.durationMs !== RESULTS_DURATION_MS || value.scoringVersion !== SCORING_VERSION || value.contentVersion !== CONTENT_VERSION) throw new HttpError(400, 'Unsupported round');
  const nonce = randomToken();
  const token = randomToken();
  const tokenHash = await digest(token);
  const id = crypto.randomUUID();
  const daily = `start:${Math.floor(now / dayMs)}`;
  const ip = await signature(secret, `${Math.floor(now / dayMs)}:${request.headers.get('CF-Connecting-IP') ?? 'local'}`);
  const minute = `minute:${ip}:${Math.floor(now / 60_000)}`;
  const hour = `hour:${ip}:${Math.floor(now / 3_600_000)}`;
  await db.batch([
    ...cleanupStatements(db, now),
    reserve(db, daily, resultsLimits.startsPerDay, (Math.floor(now / dayMs) + 1) * dayMs, nonce),
    reserve(db, minute, resultsLimits.startsPerMinute, now + 120_000, nonce, daily),
    reserve(db, hour, resultsLimits.startsPerHour, now + 7_200_000, nonce, minute),
    db.prepare(`INSERT INTO result_tokens(token_hash,result_id,started_at,expires_at)
      SELECT ?,?,?,? WHERE EXISTS(SELECT 1 FROM rate_windows WHERE key=? AND last_nonce=?)`)
      .bind(tokenHash, id, now, now + resultsLimits.tokenLifetimeMs, hour, nonce),
  ]);
  const issued = await db.prepare('SELECT result_id FROM result_tokens WHERE token_hash=?').bind(tokenHash).first();
  if (!issued) throw new HttpError(429, 'Shared round limit reached. Keep playing locally.');
  return json({ token, expiresAt: now + resultsLimits.tokenLifetimeMs });
}

async function acceptedResponse(row: TokenRow, secret: string): Promise<AcceptedResult> {
  return { id: row.result_id, score: row.score!, qualified: Boolean(row.qualified) && !row.removed,
    ...(row.qualified && !row.removed ? { editCapability: await signature(secret, `name:${row.token_hash}`) } : {}) };
}

async function submitRound(db: Database, secret: string, value: Record<string, unknown>, text: string, now: number) {
  if (typeof value.token !== 'string' || !/^[a-f0-9]{64}$/.test(value.token)) throw new HttpError(400, 'Invalid round token');
  const tokenHash = await digest(value.token);
  const token = await db.prepare('SELECT * FROM result_tokens WHERE token_hash=?').bind(tokenHash).first<TokenRow>();
  if (!token || token.expires_at < now) throw new HttpError(410, 'Round eligibility expired');
  const payloadHash = await digest(text);
  if (token.accepted_at !== null) {
    if (token.payload_hash !== payloadHash) throw new HttpError(409, 'Round already submitted');
    return json(await acceptedResponse(token, secret));
  }
  if (now - token.started_at < RESULTS_DURATION_MS) throw new HttpError(400, 'Round finished too early');
  let summary;
  try { summary = validateRound(value.round); } catch { throw new HttpError(400, 'Invalid round summary'); }
  const nonce = randomToken();
  const daily = `accepted:${Math.floor(now / dayMs)}`;
  const owns = 'EXISTS(SELECT 1 FROM result_tokens WHERE token_hash=? AND submission_nonce=?)';
  await db.batch([
    reserve(db, daily, resultsLimits.acceptedPerDay, (Math.floor(now / dayMs) + 1) * dayMs, nonce),
    db.prepare(`UPDATE result_tokens SET accepted_at=?,submission_nonce=?,payload_hash=?,score=?,expires_at=?
      WHERE token_hash=? AND accepted_at IS NULL AND removed=0 AND EXISTS(SELECT 1 FROM rate_windows WHERE key=? AND last_nonce=?)`)
      .bind(now, nonce, payloadHash, summary.score, now + resultsLimits.replayLifetimeMs, tokenHash, daily, nonce),
    db.prepare(`INSERT INTO round_summaries(id,cohort,accepted_at,score,completions,clean_completions,errors,timeouts,best_streak,categories)
      SELECT ?,?,?,?,?,?,?,?,?,? WHERE ${owns}`)
      .bind(token.result_id, RESULTS_COHORT, now, summary.score, summary.completions, summary.cleanCompletions, summary.errors, summary.timeouts, summary.bestStreak, JSON.stringify(summary.categories), tokenHash, nonce),
    db.prepare(`UPDATE result_tokens AS candidate SET qualified=((${higherRankedNames})<100) WHERE token_hash=? AND submission_nonce=?`)
      .bind(RESULTS_COHORT, tokenHash, nonce),
  ]);
  const accepted = await db.prepare('SELECT * FROM result_tokens WHERE token_hash=?').bind(tokenHash).first<TokenRow>();
  if (!accepted || accepted.accepted_at === null) throw new HttpError(503, 'Shared capacity reached. Your result remains local.');
  if (accepted.payload_hash !== payloadHash) throw new HttpError(409, 'Round already submitted');
  return json(await acceptedResponse(accepted, secret));
}

function leaderboardQuery(db: Database) {
  return db.prepare('SELECT id,score,accepted_at AS acceptedAt,initials,country FROM leaderboard WHERE cohort=? AND initials IS NOT NULL AND country IS NOT NULL ORDER BY score DESC,accepted_at,id LIMIT 100').bind(RESULTS_COHORT);
}

async function readLeaderboard(db: Database, now: number) {
  const rows = await leaderboardQuery(db).all<BoardEntry>();
  return { entries: rows.results, cohort: RESULTS_COHORT, updatedAt: now };
}

async function nameResult(db: Database, secret: string, id: string, value: Record<string, unknown>, now: number) {
  const token = await db.prepare('SELECT * FROM result_tokens WHERE result_id=?').bind(id).first<TokenRow>();
  if (!token || token.accepted_at === null || token.removed || !token.qualified || now > token.accepted_at + resultsLimits.nameLifetimeMs) throw new HttpError(410, 'Naming window closed');
  if (typeof value.capability !== 'string' || !await validSignature(secret, `name:${token.token_hash}`, value.capability)) throw new HttpError(403, 'Invalid naming capability');
  const attempt = await db.prepare('UPDATE result_tokens SET name_attempts=name_attempts+1 WHERE result_id=? AND name_attempts<10').bind(id).run();
  if (!attempt.meta.changes) throw new HttpError(429, 'Naming limit reached');
  const initials = normalizeInitials(value.initials);
  if (!initials || !isCountryCode(value.country)) throw new HttpError(400, 'Choose three permitted letters and a country from the list');
  const publication = await db.batch<BoardEntry>([
    db.prepare('DELETE FROM leaderboard WHERE id IN(SELECT id FROM leaderboard WHERE initials IS NULL OR country IS NULL LIMIT ?)').bind(resultsLimits.cleanupBatch),
    db.prepare(`INSERT INTO leaderboard(id,cohort,accepted_at,score,initials,country)
      SELECT candidate.result_id,summary.cohort,candidate.accepted_at,candidate.score,?,?
      FROM result_tokens candidate JOIN round_summaries summary ON summary.id=candidate.result_id
      WHERE candidate.result_id=? AND candidate.removed=0 AND candidate.qualified=1
      AND candidate.accepted_at>=? AND candidate.expires_at>=? AND summary.cohort=? AND (${higherRankedNames})<100
      ON CONFLICT(id) DO NOTHING`)
      .bind(initials, value.country, id, now - resultsLimits.nameLifetimeMs, now, RESULTS_COHORT, RESULTS_COHORT),
    db.prepare(`DELETE FROM leaderboard WHERE id IN(SELECT id FROM leaderboard WHERE cohort=? AND initials IS NOT NULL AND country IS NOT NULL ORDER BY score DESC,accepted_at,id LIMIT -1 OFFSET 100)`).bind(RESULTS_COHORT),
    leaderboardQuery(db),
  ]);
  const board = { entries: publication[3].results, cohort: RESULTS_COHORT, updatedAt: now };
  const entry = board.entries.find(entry => entry.id === id);
  if (!entry) throw new HttpError(410, 'Entry is no longer in the top 100');
  if (entry.initials !== initials || entry.country !== value.country) throw new HttpError(409, 'This score is already published with another name. Return to results.');
  return json({ id, initials, country: value.country, ...board });
}

export async function handleResultsRequest(request: Request, env: ResultsEnv): Promise<Response> {
  const url = new URL(request.url);
  if (!url.pathname.startsWith('/api/')) return env.ASSETS.fetch(request);
  const unavailable = (code: string) => json({ error: 'Shared results unavailable. Solo play is ready.', code }, 503);
  if (env.RESULTS_ENABLED !== 'true') return unavailable('RESULTS_DISABLED');
  if (!env.RESULTS_DB) return unavailable('RESULTS_DATABASE_UNBOUND');
  if (!env.RESULTS_SECRET || env.RESULTS_SECRET.length < 32) return unavailable('RESULTS_SIGNING_UNAVAILABLE');
  const db = env.RESULTS_DB;
  try {
    if (url.pathname === '/api/benchmarks' && request.method === 'GET') {
      const snapshot = await readBenchmarks(db);
      if (!snapshot) return json({ error: 'Benchmarks updating. Your local score is safe.' }, 503);
      return json(snapshot, 200, 'public, max-age=30');
    }
    if (url.pathname === '/api/leaderboard' && request.method === 'GET') {
      return json(await readLeaderboard(db, Date.now()), 200, 'public, max-age=30');
    }
    if (request.method !== 'POST') throw new HttpError(405, 'Method not allowed');
    if (request.headers.get('Origin') !== url.origin) throw new HttpError(403, 'Origin not allowed');
    const { value, text } = await readBody(request);
    const now = Date.now();
    if (url.pathname === '/api/rounds') return await startRound(request, db, env.RESULTS_SECRET, value, now);
    if (url.pathname === '/api/results') return await submitRound(db, env.RESULTS_SECRET, value, text, now);
    const match = /^\/api\/results\/([a-f0-9-]{36})\/name$/.exec(url.pathname);
    if (match) return await nameResult(db, env.RESULTS_SECRET, match[1], value, now);
    throw new HttpError(404, 'Not found');
  } catch (error) {
    return json({ error: error instanceof HttpError ? error.message : 'Shared results unavailable. Your result remains local.' }, error instanceof HttpError ? error.status : 503);
  }
}

export async function cleanupResults(env: ResultsEnv) {
  if (env.RESULTS_ENABLED === 'true' && env.RESULTS_DB) await env.RESULTS_DB.batch(cleanupStatements(env.RESULTS_DB, Date.now()));
}
