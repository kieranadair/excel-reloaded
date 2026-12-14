CREATE TABLE IF NOT EXISTS result_tokens (
  token_hash TEXT PRIMARY KEY,
  result_id TEXT NOT NULL UNIQUE,
  started_at INTEGER NOT NULL,
  expires_at INTEGER NOT NULL,
  accepted_at INTEGER,
  submission_nonce TEXT,
  payload_hash TEXT,
  score INTEGER,
  qualified INTEGER NOT NULL DEFAULT 0,
  removed INTEGER NOT NULL DEFAULT 0,
  name_attempts INTEGER NOT NULL DEFAULT 0
);
CREATE INDEX IF NOT EXISTS token_expiry ON result_tokens(expires_at);
CREATE TABLE IF NOT EXISTS rate_windows (
  key TEXT PRIMARY KEY,
  count INTEGER NOT NULL,
  last_nonce TEXT NOT NULL,
  expires_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS rate_expiry ON rate_windows(expires_at);
CREATE TABLE IF NOT EXISTS round_summaries (
  id TEXT PRIMARY KEY,
  cohort TEXT NOT NULL,
  accepted_at INTEGER NOT NULL,
  score INTEGER NOT NULL,
  completions INTEGER NOT NULL,
  clean_completions INTEGER NOT NULL,
  errors INTEGER NOT NULL,
  timeouts INTEGER NOT NULL,
  best_streak INTEGER NOT NULL,
  categories TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS summary_expiry ON round_summaries(accepted_at);
CREATE INDEX IF NOT EXISTS summary_cohort ON round_summaries(cohort, accepted_at);
CREATE TABLE IF NOT EXISTS leaderboard (
  id TEXT PRIMARY KEY,
  cohort TEXT NOT NULL,
  accepted_at INTEGER NOT NULL,
  score INTEGER NOT NULL,
  initials TEXT,
  country TEXT
);
CREATE INDEX IF NOT EXISTS board_rank ON leaderboard(cohort, score DESC, accepted_at, id);
CREATE TABLE IF NOT EXISTS removed_results (
  id TEXT PRIMARY KEY,
  removed_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS removal_expiry ON removed_results(removed_at);
CREATE TRIGGER IF NOT EXISTS remove_result_atomically AFTER INSERT ON removed_results
BEGIN
  DELETE FROM leaderboard WHERE id=NEW.id;
  DELETE FROM round_summaries WHERE id=NEW.id;
  UPDATE result_tokens SET removed=1,qualified=0 WHERE result_id=NEW.id;
END;
