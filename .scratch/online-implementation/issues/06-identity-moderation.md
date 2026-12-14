# 06: Leaderboard identity and moderation

Status: ready-for-agent
Assignee: /root
Completion: Not recorded
Owner acceptance: Pending
Blocked by: 05 Validated global top100
Spec: [Online play](../../online-play/spec.md)

## What to build

Leaderboard identity and moderation end-to-end, with service failure preserving solo/local records.

## Acceptance criteria

- [ ] Qualifiers optionally submit three uppercase ASCII initials and allowlisted country.
- [ ] Offensive initials rejected; edit capability expires and is never a public ID.
- [ ] Anonymous results/replay survive naming failures.
- [ ] Protected owner removal affects board and benchmark population, not only label.
- [ ] Focused API tests and exact moderation instructions.
