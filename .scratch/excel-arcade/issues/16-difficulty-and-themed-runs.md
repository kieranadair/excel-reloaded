# 16: Add escalating difficulty and themed runs

**What to build:** A player experiences more involved scenarios and occasional related-prompt runs, with clear streak multipliers, flawless bonuses and consistent randomised selection.

**Blocked by:** 14: Expand the finance shortcut catalogue, 15: Complete the six-formula catalogue.

**Status:** ready-for-agent

Spec: [Excel arcade — solo first release](../spec.md).

- [ ] Increase scenario complexity around 30/60 seconds without shortening the same task deadline; use an available variant if no harder one exists.
- [ ] Keep equal shuffled-bag weight per catalogue entry, fixture selection afterward, and no immediate repeats across bag boundaries.
- [ ] At eligible boundaries use a configurable initial 25% chance of a 2–3 distinct-entry themed run, drawn by reordering unused compatible entries. Leave at least five ordinary prompts between runs and do not force an unsuitable run.
- [ ] Clearly identify the themed run and its progress. A flawless run awards combined base points as an unmultiplied bonus; mistakes/timeouts forfeit this bonus while earned prompt points stay.
- [ ] Apply approved base × speed × multiplier calculation, rounding the final award, with 2x/3x/4x at 5/10/20 clean completions and threshold completion using the new multiplier.
- [ ] Recovered prompts do not count as clean. No bonus for an unfinished run or points for an unfinished prompt at round zero.
- [ ] Emit presentation milestones for clean runs/streak thresholds without coupling score/timing to effects. Verify boundary awards, failure recovery and sampling behaviour with small controlled checks.
