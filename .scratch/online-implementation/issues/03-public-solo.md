# 03: Publish public solo

Spec: [Online play](../../online-play/spec.md)
Status: ready-for-human
Assignee: /root
Completion: Not recorded
Owner acceptance: Pending
Blocked by: 01 Repeatable five-clean rewards, 02 Continuous play without pause

## What to build

Publish public solo through user-visible behaviour and necessary deployment/storage boundaries.

## Acceptance criteria

- [x] Static-only Cloudflare configuration and checked main publishing; no paid dependencies.
- [x] Production enablement requires explicit Free-plan confirmation and secrets.
- [x] Detailed standalone domain, deployment and restoration guides.
- [x] Checked immutable build artifact carries source identity; restore can reuse it.
- [ ] Owner configuration and real public deployment evidence recorded separately.

## Prepared implementation and remaining owner work

Source c675282 with recovery fix5d6c011. Standard checks passed, Wrangler4.54.0
static-only dry-run passed (no bindings), YAML parsed. Spec review found no
actionable issues; Standards review found and then confirmed the recovery
retention fix. No browser checks or actual deployment performed.

Owner must follow docs/setup/01-ACCOUNT-AND-DOMAIN.txt, then02-GITHUB-PUBLISHING
and03-RESTORE-AND-OPERATE.txt. Confirm Free/no-paid usage, account ID, scoped
secret and enable gates; supply actual domain or use workers.dev. Record real
URL/source/run/provider ID and user browser result. Until then this ticket
is prepared, not completed: no live Cloudflare success is claimed.
