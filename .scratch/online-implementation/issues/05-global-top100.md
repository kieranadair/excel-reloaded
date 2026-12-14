# 05: Validated global top100

Status: ready-for-agent
Assignee: /root
Completion: Not recorded
Owner acceptance: Pending
Blocked by: 03 Publish public solo, 04 Local solo history
Spec: [Online play](../../online-play/spec.md)

## What to build

Validated global top100 end-to-end, with service failure preserving solo/local records.

## Acceptance criteria

- [ ] Optional same-origin round-token/submission/read path; solo never waits.
- [ ] Atomic idempotent validation, security/rate caps and indexed retention.
- [ ] Top10 large plus90 compact, only compatible completed90second solo.
- [ ] Server-side summary validation and no raw-keystroke storage.
- [ ] D1 configuration/migration/Free-only setup guide and focused handler tests.
