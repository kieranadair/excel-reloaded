# 16: Add escalating difficulty and themed runs

**What to build:** A player experiences more involved scenarios and occasional related-prompt runs, with clear streak multipliers, flawless bonuses and consistent randomised selection.

**Blocked by:** 14: Expand the finance shortcut catalogue, 15: Complete the six-formula catalogue.

**Status:** ready-for-human

Spec: [Excel arcade — solo first release](../spec.md).

- [x] Increase scenario complexity around 30/60 seconds without shortening the same task deadline; use an available variant if no harder one exists.
- [x] Keep equal shuffled-bag weight per catalogue entry, fixture selection afterward, and no immediate repeats across bag boundaries.
- [x] At eligible boundaries use a configurable initial 25% chance of a 2–3 distinct-entry themed run, drawn by reordering unused compatible entries. Leave at least five ordinary prompts between runs and do not force an unsuitable run.
- [x] Clearly identify the themed run and its progress. A flawless run awards combined base points as an unmultiplied bonus; mistakes/timeouts forfeit this bonus while earned prompt points stay.
- [x] Apply approved base × speed × multiplier calculation, rounding the final award, with 2x/3x/4x at 5/10/20 clean completions and threshold completion using the new multiplier.
- [x] Recovered prompts do not count as clean. No bonus for an unfinished run or points for an unfinished prompt at round zero.
- [x] Emit presentation milestones for clean runs/streak thresholds without coupling score/timing to effects. Verify boundary awards, failure recovery and sampling behaviour with small controlled checks.

## Implementation — 2026-12-10

Implemented in `c7b5b17`. Difficulty selects the highest available unlocked scenario at new-prompt boundaries after30/60 elapsed seconds, falling back to available content. Active scenarios/deadlines remain unchanged.

Authored theme metadata groups compatible commands. After at least five ordinary prompts, an eligible boundary has a25% initial chance of a2–3 distinct-entry run. Only unused bag entries are reordered; sampling identities, complete bags and no immediate repeats are preserved. Run progress/potential bonus appear beside the hints. Mistakes/timeouts forfeit the run bonus without removing prompt awards. A flawless completed run adds its combined base points once, unmultiplied; unfinished runs receive none at round zero. Clean-run count is included in the summary.

The engine emits streak/run milestones independently of presentation. Existing milestone thresholds remain5/10/20/30/50; UI prefers a run callout if both kinds occur on one completion. Ordinary successes keep small feedback. Resume does not replay milestones or awards.

Verification:94 tests, build/typecheck, all8 browser scripts. Focused engine tests cover exact30/60 boundaries, fallback,2/3-step bonuses, default25% boundary, five-prompt cooldown, bag/refill identity, mistakes/timeouts, pause/hold, roundzero, simultaneous milestones and5/10/20 scoring. Browser checks cover progress, bonus/callout, failure recovery and rendered difficulty levels. The browser tier check allows50ms after a deadline for DOM rendering; exact boundary logic is verified at the controlled engine seam. Both review axes clear. Published to existing public Site version10. See `implementation-16.json`.
