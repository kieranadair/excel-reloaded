CREATE TABLE IF NOT EXISTS benchmark_state (
  id INTEGER PRIMARY KEY CHECK(id=1),
  revision INTEGER NOT NULL DEFAULT 0
);
INSERT OR IGNORE INTO benchmark_state(id,revision) VALUES(1,0);
CREATE TABLE IF NOT EXISTS benchmark_snapshots (
  cohort TEXT PRIMARY KEY,
  updated_at INTEGER NOT NULL,
  revision INTEGER NOT NULL,
  payload TEXT NOT NULL
);
DROP TRIGGER IF EXISTS remove_result_atomically;
CREATE TRIGGER remove_result_atomically AFTER INSERT ON removed_results
BEGIN
  UPDATE benchmark_state SET revision=revision+1 WHERE id=1;
  DELETE FROM benchmark_snapshots;
  DELETE FROM leaderboard WHERE id=NEW.id;
  DELETE FROM round_summaries WHERE id=NEW.id;
  UPDATE result_tokens SET removed=1,qualified=0 WHERE result_id=NEW.id;
END;
