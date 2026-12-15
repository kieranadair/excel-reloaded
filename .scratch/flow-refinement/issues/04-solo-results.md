# 04: Streamlined solo results

**What to build:** Players see a clear score-to-history results page, with a celebrating avatar, immediate benchmarks and keyboard scrolling/replay.

**Blocked by:** 01: Home, branding and Hall of Fame page.

Status: ready-for-agent
Type: feature
Completion: Not started
User acceptance: Breakdown approved; implementation not yet reviewed

## Acceptance criteria

- [ ] Keep score explosion/count-up. Order is score, compact Completed/Best Streak/Misses/Timed Out, accomplishments, permanently open benchmarks, personal best/recent history.
- [ ] Avatar appears beside score without name/tagline, celebrates once using an existing move then idles, and stays visible beside scrolling content without covering it.
- [ ] Accomplishments use the existing Shared score accepted text scale/style; preserve each earned name, amount, repeated award and final score without double credit. Remove redundant metadata/explanations.
- [ ] Remove Shared score accepted, Back to character selection, recent count and browser-storage caveats. Reuse the old accomplishments-box treatment for personal best/history.
- [ ] Show three latest eligible local rounds by default, preserving current row style and cohort/history bounds. R expands/collapses only older rounds underneath without duplicates; concise key hint is visible.
- [ ] Benchmarks load once, are always expanded and cannot collapse. Retain distributions, meaningful metric/units/placement and honest low-sample/no-exposure/failure states; strip technical/caveat/cohort/repeated submitted-round copy.
- [ ] Category exploration and retry remain keyboard-operable with a clear focus/exit route. Up/Down scrolls page outside active controls; prevent conflicts with selector navigation. No polling or new aggregation work.
- [ ] Enter PLAY AGAIN returns selection; Esc BACK TO TITLE returns home. Preserve unskippable reveal/qualification gates and fresh-key protection; all keyboard changes coexist with either current or new naming flow.

## Verification

Use existing results/history/session tests for replay/home gating and eligible recent ordering. Test nontrivial expansion/focus logic at its public state boundary if needed; no copy/style mirror tests. TypeScript/build checks and owner visual feedback.

## Scope and traceability

Implements parent spec user stories 23, 24, 25, 26, 27. Parent spec and ADR0019 govern exact copy and behavior. No prototype gate. Existing full-screen, cheap-check, owner-browser and Free-only constraints apply.
