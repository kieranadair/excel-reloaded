# 03: Publish public solo

Spec: [Online play](../../online-play/spec.md)
Status: ready-for-human
Assignee: /root
Completion: recorded 2026-12-14
Owner acceptance: Accepted 2026-12-14
Blocked by: 01 Repeatable five-clean rewards, 02 Continuous play without pause

## What to build

Publish public solo through user-visible behaviour and necessary deployment/storage boundaries.

## Acceptance criteria

- [x] Static-only Cloudflare configuration and checked main publishing; no paid dependencies.
- [x] Production enablement requires explicit Free-plan confirmation and secrets.
- [x] Detailed standalone domain, deployment and restoration guides.
- [x] Checked immutable build artifact carries source identity; restore can reuse it.
- [x] Owner configuration and real public deployment evidence recorded separately.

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

## Publication and acceptance — 2026-12-14

Owner supplied https://excel-reloaded.kieran-adair.workers.dev/ and confirmed
private-window round play, five-clean bonus and persisted history after reload.
GitHub API confirms Check49267804910, deploy and Publish checked static game
succeeded at18de8edbb2f087e5718b270ef549417c822a0c00. Owner saved
CF_ACCEPTED_RUN_ID=49267804910 as a repository variable. Custom domain deferred
until remaining tickets are complete. Current release evidence now points to
Cloudflare; earlier prepared-only notes above are historical. Direct agent HTTP
returned403; no browser verification or provider version ID is fabricated.
