# 04: Streamlined solo results

**What to build:** Players see a clear score-to-history results page, with a celebrating avatar, immediate benchmarks and keyboard scrolling/replay.

**Blocked by:** 01: Home, branding and Hall of Fame page.

Status: ready-for-human
Type: feature
Completion: Implemented and independently reviewed
User acceptance: Breakdown approved; owner fullscreen/results feedback pending

## Acceptance criteria

- [x] Keep score explosion/count-up. Order is score, compact Completed/Best Streak/Misses/Timed Out, accomplishments, permanently open benchmarks, personal best/recent history.
- [x] Avatar appears beside score without name/tagline, celebrates once using an existing move then idles, and stays visible beside scrolling content without covering it.
- [x] Accomplishments use the existing Shared score accepted text scale/style; preserve each earned name, amount, repeated award and final score without double credit. Remove redundant metadata/explanations.
- [x] Remove Shared score accepted, Back to character selection, recent count and browser-storage caveats. Reuse the old accomplishments-box treatment for personal best/history.
- [x] Show three latest eligible local rounds by default, preserving current row style and cohort/history bounds. R expands/collapses only older rounds underneath without duplicates; concise key hint is visible.
- [x] Benchmarks load once, are always expanded and cannot collapse. Retain distributions, meaningful metric/units/placement and honest low-sample/no-exposure/failure states; strip technical/caveat/cohort/repeated submitted-round copy.
- [x] Category exploration and retry remain keyboard-operable with a clear focus/exit route. Up/Down scrolls page outside active controls; prevent conflicts with selector navigation. No polling or new aggregation work.
- [x] Enter PLAY AGAIN returns selection; Esc BACK TO TITLE returns home. Preserve unskippable reveal/qualification gates and fresh-key protection; all keyboard changes coexist with either current or new naming flow.

## Verification

Use existing results/history/session tests for replay/home gating and eligible recent ordering. Test nontrivial expansion/focus logic at its public state boundary if needed; no copy/style mirror tests. TypeScript/build checks and owner visual feedback.

## Scope and traceability

Implements parent spec user stories 23, 24, 25, 26, 27. Parent spec and ADR0019 govern exact copy and behavior. No prototype gate. Existing full-screen, cheap-check, owner-browser and Free-only constraints apply.

## Implementation evidence

Results order/typography follows the spec. A separate sticky avatar column
celebrates during count-up then idles; returning from Hall of Fame does not
replay the move. Three cohort-filtered recent rounds show immediately; R
expands older rows. Enter/Esc/R use existing session fresh-key/reveal gates.

Benchmarks are always open and use one bounded latest-round client promise
across remounts. Explicit retry creates the next request. B focuses the native
selector/retry; Esc/Tab returns to page navigation; control keys do not replay.

31 focused session/client/history tests and TypeScript passed. Integrated
checks passed:270 game tests, assets/tools, root/prefix builds and offline
audits. Independent spec/standards reviews againstb807d59 through006bc2c
returned0 substantive findings; completed-check status notes corrected.
Published by workflow49697099065: check/deploy/publish all succeeded.
Durable evidence: docs/evidence/flow-refinement.json, ticket04. No agent browser checks. Owner check: score reveal,
sticky avatar while scrolling, R history, B category/retry, Esc/Tab back, and
Enter replay/Esc title. No service configuration changes.

## Owner feedback

The entrance move is desired, but move text such as “cell shock” still shows;
queued11. More spacing between score, keyboard hints and initial summary
numbers is queued13. This is feedback, not blanket visual acceptance.
