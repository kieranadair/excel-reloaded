# 13: More space between score, key instructions and initial result numbers

**What to build:** Give the opening results sections more breathing room.

**Blocked by:** None. Follow-up to implemented04.

Status: ready-for-human
Type: polish
Completion: Implemented, independently reviewed and published
User acceptance: Requested directly in results feedback

## Acceptance criteria

- [x] Increase visual separation between TOTAL SCORE, the Play Again/back/scroll keyboard instructions, and the first summary-number row (the initial “BANs”: Completed/Best Streak/Misses/Timed Out).
- [x] Preserve the current content order, compact awards, keyboard-only navigation and sticky avatar column. Keep full-screen laptop/monitor readability and the established rave styling.
- [x] Create whitespace through layout gaps/margins rather than adding labels, boxes or explanatory copy.

## Verification

TypeScript/build checks only if code changes require them; no tests mirroring CSS values. Owner fullscreen visual feedback; no agent browser checks.

## Source

Owner: “Add a bit of white space between the score, key instructions, and initial BANs.”

## Implementation

Increased score-to-key-instructions margin16→32px and instructions-to-summary margin28→44px. Content/order, awards, sticky avatar and all behavior unchanged. No CSS mirror tests or agent browser checks; owner fullscreen appearance check pending.

Verification:283tests/31files and full check passed (type/assets/tools/root+prefix audits). Spec/standards reviews:0 findings each. Source 14bd44e4806e97a4a6849a520edb1cb34b19fd0c; workflow 49731199495:check/deploy/publish success. No agent browser checks; owner fullscreen appearance check pending.
