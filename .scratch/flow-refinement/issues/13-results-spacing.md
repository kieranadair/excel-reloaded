# 13: More space between score, key instructions and initial result numbers

**What to build:** Give the opening results sections more breathing room.

**Blocked by:** None. Follow-up to implemented04.

Status: ready-for-agent
Type: polish
Completion: Not started
User acceptance: Requested directly in results feedback

## Acceptance criteria

- [ ] Increase visual separation between TOTAL SCORE, the Play Again/back/scroll keyboard instructions, and the first summary-number row (the initial “BANs”: Completed/Best Streak/Misses/Timed Out).
- [ ] Preserve the current content order, compact awards, keyboard-only navigation and sticky avatar column. Keep full-screen laptop/monitor readability and the established rave styling.
- [ ] Create whitespace through layout gaps/margins rather than adding labels, boxes or explanatory copy.

## Verification

TypeScript/build checks only if code changes require them; no tests mirroring CSS values. Owner fullscreen visual feedback; no agent browser checks.

## Source

Owner: “Add a bit of white space between the score, key instructions, and initial BANs.”
