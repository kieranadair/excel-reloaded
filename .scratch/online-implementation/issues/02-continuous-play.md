# 02: Continuous play without pause

Spec: [Public launch, anonymous solo results and battle mode](../../online-play/spec.md)

Status: ready-for-human
Assignee: /root
Completion: recorded (implementation)
Owner acceptance: Pending
Blocked by: None

## What to build

Continuous gameplay through clock, focus, input, audio and presentation.

## Acceptance criteria

- [x] Remove gameplay pause controls and resume countdowns.
- [x] Focus loss clears held input without freezing timers.
- [x] Elapsed time reconciles hidden prompt deadlines and round end.
- [x] Audio/FX suspend only presentation; results reveal stays visible and unskippable.
- [x] Focused session/clock tests; user performs browser checks.

## Verification

Standard automated check passed: 189 unit tests, eight publishing-tool tests,
accepted character asset checks, TypeScript and root/subdirectory offline
build audits. No browser checks performed. Source commit6e7687f; user
appearance/keyboard/audio acceptance pending. Existing live site unchanged.

Independent Standards and Spec reviews found no actionable issues.
