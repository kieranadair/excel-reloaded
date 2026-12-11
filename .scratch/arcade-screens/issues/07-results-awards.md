# 07: Celebrate results and explain earned awards

**What to build:** Deliver explosion (~1 second), final score counting from zero (~2 seconds), then named run bonuses/milestone counts and completed/best streak/Misses/Timed Out statistics. Persist earned award records only within the round, through prompt changes, with no double-counting or fabricated rewards. Unskippable full-FX reveal, final-score freeze, fresh Enter Play Again -> character selection. Works with whichever characters are integrated; no dependency on completing the whole roster. Cheap event/clock award tests; user judges reveal pacing/readability.

**Blocked by:** 03: Play from the arcade title through the countdown.

**Status:** ready-for-human

**Completion:** implemented; user results pacing/readability acceptance pending

**User acceptance:** pending; required appearance/move gates are never implied by ticket approval.

## Acceptance criteria

- [ ] At zero freeze the final score and recognition, show ~1 second of explosion and ~2 seconds of zero-to-final score count-up, then awards/stats and Play Again.
- [ ] No reveal skip or queued/held-key replay; fresh Enter after reveal returns to character selection, never directly to countdown.
- [ ] Show completed challenges, best streak, Misses and Timed Out, with no grade or skipped count.
- [ ] Retain named flawless linked-run bonuses and streak milestones across prompt transitions; group repeats with counts/bonus totals and present a concise empty state if needed.
- [ ] Award history is round-local and resets on a new round; no double-counting, fabricated streak bonuses or unfinished-run awards. Cover simultaneous run and streak achievements.
- [ ] Full FX is always enabled; existing music fade remains. Works with the current roster without waiting for every new skin.
- [ ] Use cheap event/clock award tests and ask user to check reveal pacing, legibility, totals and replay.

## Working constraints

Follow the agreed specification and existing working rules. Self-explanatory code, no application Markdown; supporting evidence TXT/JSON. Cheap automated behavioural checks only. All browser/visual/audio checks belong to the user. Preserve full-screen gameplay, prototype and asset provenance. Record automated evidence, actual feedback and pending checks separately.

## Implementation — 2026-12-11

Full-screen one-second explosion, two-second zero-to-final count-up, then selected character, score, completed/best streak/Misses/Timed Out stats, grouped named awards and Enter Play Again. Session elapsed time controls reveal and fresh-key replay gate; no skip or queued held Enter. Enter returns to selection, requiring another fresh Enter for countdown. Existing one-second music fade retained.

Round-local grouped awards retain only actually earned milestone events across prompt transitions; repeated names accumulate counts and run bonus totals. Streak records have no bonus; score never recomputed from results. New rounds reset history. No grade or skipped statistic. Empty awards state is concise. Award list can scroll with native keyboard focus; reveal cannot be skipped.

Focused event/clock/audio checks cover reveal boundaries/count-up/frozen score, held/repeat replay gate, existing replay/new-round flow, repeated run/streak grouping, simultaneous run/streak award and unchanged score, unfinished-run exclusion, round-local reset and music fade. No browser checks performed.

User checks pending: explosion/count-up feels exciting and lasts about3seconds before Play Again; score finishes at the gameplay total; stats/awards readable and plausible, bonuses already included; no grade/Skip; Enter during reveal does nothing and fresh Enter after reveal returns to character selection; selected character carries through; music fades as before. Empty-award round should show no invented awards.

Automated evidence: npm run check passed: 142 tests across eleven files; TypeScript, both production builds and offline root/subdirectory asset audits passed. No agent browser/visual/audio checks.

Review follow-up: reveal and CSS animations now freeze on focus loss and resume their remaining time on focus return; gameplay pause remains manual-resume as before. Session event test covers focus suspension, remaining reveal, and no early replay. Explosion duration shared with CSS through one presentation variable.

Focused static follow-up cleared the focus-suspension and shared-duration fixes. Actual focus-return animation continuity remains a user check.

Final automated suite:143 tests passed. Published public version32 successfully; runtime2f703107533ae246305db0f094b6f88ee9c8499a; hosting2ba26054a49033dece23bbb54e80976dc3d7c24c. Native deployment succeeded; user pacing/readability/focus-return acceptance pending. Exact release IDs in docs/evidence/release.json.
