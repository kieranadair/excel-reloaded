# 12: Progressive solo streak accomplishments and increasing bonuses

**What to build:** Replace repeated five-clean solo bonuses with increasingly demanding accomplishment groups and larger rewards.

**Blocked by:** None. Queued scoring change; ADR0020 supersedes the solo reward direction in ADR0012 when implemented.

Status: ready-for-human
Type: feature
Completion: Implemented, independently reviewed and published
User acceptance: Direction and miss/reset behavior explicitly confirmed; implementation not reviewed

## Acceptance criteria

- [x] Solo reward targets require additional clean groups of5,10,15,20… completions, increasing by5 each tier. These are not cumulative streak thresholds: the first two awards require5 then10 more clean completions,15 total if uninterrupted.
- [x] On a miss or timeout, clear progress toward the current target but keep the unlocked tier for that round. Example: after earning the5 reward, a miss during the next group leaves the target at10, with progress reset to0.
- [x] A new solo round starts again at the5 target. Keep this ladder in round memory; no account or cross-round persistence.
- [x] Begin with the current50,000-point bonus, increasing by50,000 each tier:50,000;100,000;150,000;200,000… . Keep these as additive bonuses, with ordinary base/speed scoring unchanged and no score multiplier.
- [x] Show current progress against the actual next target in solo counters/bars, and trigger the existing special move/pop-up on each earned reward. Recovered prompts containing a mistake do not count as clean.
- [x] Record the actual earned name, group target and bonus together. Results use clear rows such as “SPREADSHEET SAVAGE! · 5 STREAK · +50,000” and “CELL-POCALYPSE · 10 STREAK · +100,000”. Use the game's themed accomplishment language and preserve repeated awards where earned.
- [x] Preserve actual longest uninterrupted streak as its own statistic. Do not confuse the current tier's additional-group target with total clean completions or longest streak.
- [x] This changes solo streak rewards. Battle's five-clean attack cadence and separate five-move themed-ring rules remain unchanged, including the GET ALL5 guidance queued in10.
- [x] Update the real scoring model, award storage, server score recomputation and necessary result contracts together. Introduce a new scoring/cohort version so old/new scores are not compared directly; retain old local history under its existing cohort and preserve existing data/normal retention policy. No D1 rollback, new account or raw-key submission.

## Verification

Cheap existing round/session, reward, history and production-SQL submission tests: successive additional groups; misses/timeouts keeping tier but resetting progress; new-round reset; 50,000 increments; simultaneous ring/reward credit exactly once; saved result labels; client/server score agreement and version separation. Owner checks the changing target/bar and result presentation. No agent browser checks.

## Confirmed clarification

Owner chose “Additional groups:5, then10 more, then15 more, then20 more” and “Keep the unlocked tier; reset progress toward the next reward”. Continue the same+5/+50,000 sequence beyond20; the starting bonus is the existing50,000.

## Owner implementation override

Existing solo results are disposable test data to be cleared later. No special old/new score preservation or migration work; retain the normal version mechanism. No wipe in this ticket.

## Latest clarification

Owner confirmed counter0/5, reward, counter0/10, reward, counter0/15. A miss at3/15 resets0/15. Rewards increment by50k, replacing doubling. Owner prefers conversational pauses for clarification rather than question popups.

## Implementation

Shared reward progression drives reducer and server recomputation; solo uses increasing groups and+50k bonuses, battle opts into fixed five-clean rewards. Counter/bar and earned result rows use actual targets; ordinary score, best streak, rings and signature selection remain unchanged. Protocol friend-5 rejects old room snapshots missing reward progress; no binding/migration change. Owner checks pending; no agent browser checks.

Verification:283tests/31files and full check passed, including type/assets/tools/root+prefix audits. Spec/standards reviews:0 findings each. Source ba1383a188ea24404b51f2bac29dbe6423d4b328, workflow 49730226329:check/deploy/publish success. No agent browser checks; owner appearance check pending.
