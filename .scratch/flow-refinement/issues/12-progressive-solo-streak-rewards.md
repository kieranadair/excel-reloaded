# 12: Progressive solo streak accomplishments and doubling bonuses

**What to build:** Replace repeated five-clean solo bonuses with increasingly demanding accomplishment groups and larger rewards.

**Blocked by:** None. Queued scoring change; ADR0020 supersedes the solo reward direction in ADR0012 when implemented.

Status: ready-for-agent
Type: feature
Completion: Not started
User acceptance: Direction and miss/reset behavior explicitly confirmed; implementation not reviewed

## Acceptance criteria

- [ ] Solo reward targets require additional clean groups of5,10,15,20… completions, increasing by5 each tier. These are not cumulative streak thresholds: the first two awards require5 then10 more clean completions,15 total if uninterrupted.
- [ ] On a miss or timeout, clear progress toward the current target but keep the unlocked tier for that round. Example: after earning the5 reward, a miss during the next group leaves the target at10, with progress reset to0.
- [ ] A new solo round starts again at the5 target. Keep this ladder in round memory; no account or cross-round persistence.
- [ ] Begin with the current50,000-point bonus, doubling each tier:50,000;100,000;200,000;400,000… . Keep these as additive bonuses, with ordinary base/speed scoring unchanged and no score multiplier.
- [ ] Show current progress against the actual next target in solo counters/bars, and trigger the existing special move/pop-up on each earned reward. Recovered prompts containing a mistake do not count as clean.
- [ ] Record the actual earned name, group target and bonus together. Results use clear rows such as “SPREADSHEET SAVAGE! · 5 STREAK · +50,000” and “CELL-POCALYPSE · 10 STREAK · +100,000”. Use the game's themed accomplishment language and preserve repeated awards where earned.
- [ ] Preserve actual longest uninterrupted streak as its own statistic. Do not confuse the current tier's additional-group target with total clean completions or longest streak.
- [ ] This changes solo streak rewards. Battle's five-clean attack cadence and separate five-move themed-ring rules remain unchanged, including the GET ALL5 guidance queued in10.
- [ ] Update the real scoring model, award storage, server score recomputation and necessary result contracts together. Introduce a new scoring/cohort version so old/new scores are not compared directly; retain old local history under its existing cohort and preserve existing data/normal retention policy. No D1 rollback, new account or raw-key submission.

## Verification

Cheap existing round/session, reward, history and production-SQL submission tests: successive additional groups; misses/timeouts keeping tier but resetting progress; new-round reset; doubling amounts; simultaneous ring/reward credit exactly once; saved result labels; client/server score agreement and version separation. Owner checks the changing target/bar and result presentation. No agent browser checks.

## Confirmed clarification

Owner chose “Additional groups:5, then10 more, then15 more, then20 more” and “Keep the unlocked tier; reset progress toward the next reward”. Continue the same+5/doubling sequence beyond20; the starting bonus is the existing50,000.
