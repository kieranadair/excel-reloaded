# 11: Play a complete round with chords

**What to build:** A player can start, complete and replay a 90-second chord round in the approved compact composition, using a portable production application rather than the throwaway prototype.

**Blocked by:** None (can start immediately).

**Status:** ready-for-human

Spec: [Excel arcade — solo first release](../spec.md).

- [x] Use the approved TypeScript/Vite/React stack with framework-independent input/round logic, CSS/SVG foreground and extensible content-driven prompts; retain prototype and screenshot reference material.
- [x] Document reproducible install, development, test and static-build commands; include a dependency lockfile and configurable deployment base. Built code/assets contain no Cloud-preview or absolute workspace/attachment dependencies.
- [x] Provide Start, one visible finance chord prompt at a time, recognised-key highlighting, scripted sheet changes, score/streak/timer, an avatar placeholder, results and Replay. Preserve sheet top-left, inputs below and scoring/avatar right with compact width and centre spacing.
- [x] Accept chord constituent order naturally; ignore key auto-repeat and prevent stale held modifiers from scoring again. Reject wrong keys, show giant X, reset clean streak and preserve accepted progress.
- [x] Use approved quick-chord points/deadline and clean-streak rules; promptly timeout/advance and award no unfinished-prompt credit when the 90-second round ends.
- [x] Keep a successful sheet visible for 1.1 seconds while round time continues and input is ignored. The next prompt receives its full allowance. Start/Resume/Replay buttons remain stable during rendering.
- [x] Pause on blur/manual pause; freeze timers, clear held keys, preserve progress/success phase and resume through a three-second countdown.
- [x] Show current-round total/completions/errors/timeouts/best streak and replay without saving scores/history. No backend or functioning spreadsheet.
- [x] Run focused input/time-boundary checks and one browser round flow; make this slice independently demoable from the static build.

## Implementation result

Implemented 2026-12-10 in the excel-reloaded checkout. Thirteen input/time-boundary checks pass; scripted Chromium flow covers start, recovery, pause/countdown, full round, results and replay. Root and configured-subdirectory static builds checked. Original prototype and screenshot preserved. Native Windows behaviour continues to rely on the earlier baseline evidence; this slice does not claim new Windows certification. See ../implementation-11.json for recorded evidence.
