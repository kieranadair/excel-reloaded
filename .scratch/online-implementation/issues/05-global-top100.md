# 05: Validated global top100

Status: ready-for-human
Assignee: /root
Completion: Implemented and live
Owner acceptance: Accepted2026-12-14 — “All checks pass”
Blocked by: 03 Publish public solo, 04 Local solo history
Spec: [Online play](../../online-play/spec.md)

## What to build

Validated global top100 end-to-end, with service failure preserving solo/local records.

## Acceptance criteria

- [x] Optional same-origin round-token/submission/read path; solo never waits.
- [x] Atomic idempotent validation, security/rate caps and indexed retention.
- [x] Top10 large plus90 compact, only compatible completed90second solo.
- [x] Server-side summary validation and no raw-keystroke storage.
- [x] D1 configuration/migration/Free-only setup guide and focused handler tests.

## Evidence and owner handoff

- Source ab50c2b; automated evidence docs/evidence/shared-results-preparation.json.
- Shared service defaults disabled; no remote database/schema/secret configured.
- Follow docs/setup/05-SHARED-RESULTS.txt, then concise acceptance there.
- Owner removal/configuration: docs/setup/06-MODERATION-AND-RESULTS-OPERATIONS.txt.
- Browser acceptance pending; no agent browser checks.

## Acceptance2026-12-14

Owner: “All checks pass.” Live source3e3b33d, checked/published run49289854357.
Earlier pending-setup notes above are superseded. Current evidence:
docs/evidence/shared-results-preparation.json and release.json.
