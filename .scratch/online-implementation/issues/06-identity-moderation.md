# 06: Leaderboard identity and moderation

Status: ready-for-human
Assignee: /root
Completion: Implemented in source; D1 activation pending
Owner acceptance: Pending
Blocked by: 05 Validated global top100
Spec: [Online play](../../online-play/spec.md)

## What to build

Leaderboard identity and moderation end-to-end, with service failure preserving solo/local records.

## Acceptance criteria

- [x] Qualifiers optionally submit three uppercase ASCII initials and allowlisted country.
- [x] Offensive initials rejected; edit capability expires and is never a public ID.
- [x] Anonymous results/replay survive naming failures.
- [x] Protected owner removal affects board and benchmark population, not only label.
- [x] Focused API tests and exact moderation instructions.

## Evidence and owner handoff

- Source ab50c2b; automated evidence docs/evidence/shared-results-preparation.json.
- Shared service defaults disabled; no remote database/schema/secret configured.
- Follow docs/setup/05-SHARED-RESULTS.txt, then concise acceptance there.
- Owner removal/configuration: docs/setup/06-MODERATION-AND-RESULTS-OPERATIONS.txt.
- Browser acceptance pending; no agent browser checks.
