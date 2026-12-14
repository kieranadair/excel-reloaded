# 04: Local solo history

Spec: [Online play](../../online-play/spec.md)
Status: ready-for-human
Assignee: /root
Completion: recorded (implementation)
Owner acceptance: Accepted 2026-12-14
Blocked by: 01 Repeatable five-clean rewards

## What to build

Local solo history through user-visible behaviour and necessary deployment/storage boundaries.

## Acceptance criteria

- [x] Browser-local personal best and last20 completed solo results.
- [x] Separate content/scoring/duration cohorts; no accounts or remote submissions.
- [x] Record a round once; retain personal best after it leaves recent history.
- [x] Storage unavailable/corrupt cannot block play.
- [x] Results show best and recent history without slowing replay.

## Verification

192 unit tests pass (18 files), eight Python tools tests, two Node deployment
regressions, accepted asset checks, typecheck and root/prefix builds/audits.
New history tests cover repeated completion capture, bounded recent history,
retained bests, duration/version separation and corrupt/unavailable storage.
Spec/Standards reviews found no remaining actionable issues. User checks only:
finish rounds, inspect best/recent results, reload, try another round, confirm
storage-disabled play still works. No browser verification by agent.

Owner confirmed the public round/five-clean bonus and reload history checks
on2026-12-14. Acceptance captured in docs/evidence/release.json.
