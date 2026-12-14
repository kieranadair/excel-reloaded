# 06: Leaderboard identity, celebration and moderation

Status: ready-for-human
Assignee: /root
Completion: Implemented and live
Owner acceptance: Accepted2026-12-14 — “All checks pass”
Blocked by: 05 Validated global top100
Spec: [Online play](../../online-play/spec.md)

## What to build

Leaderboard identity, celebration and moderation end-to-end, with service failure preserving solo/local records.

## Acceptance criteria

- [x] Qualifiers must submit three uppercase ASCII initials and allowlisted country.
- [x] Offensive initials rejected; edit capability expires and is never a public ID.
- [x] Dedicated celebration precedes required naming; a fresh highlighted board follows saving. Enter returns to results, then normal replay; service failure cannot trap local results.
- [x] Protected owner removal affects board and benchmark population, not only label.
- [x] Focused API tests and exact moderation instructions.

## Evidence and owner handoff

- Source ab50c2b; automated evidence docs/evidence/shared-results-preparation.json.
- Shared service defaults disabled; no remote database/schema/secret configured.
- Follow docs/setup/05-SHARED-RESULTS.txt, then concise acceptance there.
- Owner removal/configuration: docs/setup/06-MODERATION-AND-RESULTS-OPERATIONS.txt.
- Browser acceptance pending; no agent browser checks.

## Owner amendment2026-12-14

Big top100 celebration, mandatory initials/country, animated named board
entry, Enter closes to standard results, fresh Enter replays. Replaces the
optional inline naming form. Cheap event/clock + request checks only; browser
feel/appearance remain owner checks.

Amendment verification: full check203 tests plus extra focused naming test
passed (204 total in source). Review: standards no findings; spec outage
recovery fixed and confirmed, pending submission cannot bypass qualification.
27 affected tests and typecheck passed after fixes. Browser feedback pending.

## Acceptance2026-12-14

Owner: “All checks pass.” Live source3e3b33d, checked/published run49289854357.
Earlier pending-setup notes above are superseded. Current evidence:
docs/evidence/shared-results-preparation.json and release.json.
