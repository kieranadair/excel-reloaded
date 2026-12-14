# 01: Repeatable five-clean rewards

Spec: [Public launch, anonymous solo results and battle mode](../../online-play/spec.md)

Status: ready-for-human
Assignee: /root
Completion: recorded (implementation)
Owner acceptance: Accepted 2026-12-14
Blocked by: None

## What to build

Repeatable fixed solo rewards through scoring, feedback and results.

## Acceptance criteria

- [x] Every five clean completions earns 50,000; no multiplier or escalating tier.
- [x] Miss/timeout resets incomplete progress; recovery does not count as clean.
- [x] Independent ring bonuses count once; named accomplishments show actual earned amounts.
- [x] Longest streak remains; appropriate callouts/signatures repeat every five.
- [x] Focused reducer/presentation tests and scoring version included.

## Verification

Standard automated check passed: 189 unit tests, eight publishing-tool tests,
accepted character asset checks, TypeScript and root/subdirectory offline
build audits. No browser checks performed. Source commit6e7687f; user
appearance/keyboard/audio acceptance pending. Existing live site unchanged.

Independent Standards and Spec reviews found no actionable issues.

Owner confirmed the public round/five-clean bonus and reload history checks
on2026-12-14. Acceptance captured in docs/evidence/release.json.
