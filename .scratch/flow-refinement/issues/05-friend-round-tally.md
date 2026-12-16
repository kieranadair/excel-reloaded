# 05: Friend-only battles and running tally

**What to build:** Battle Mode starts friend play directly, and each completed battle contributes to one temporary running tally across mutually confirmed rematches rather than a best-of series.

**Blocked by:** 01: Home, branding and Hall of Fame page.

Status: ready-for-human
Type: feature
Completion: Implemented, independently reviewed and published
User acceptance: Breakdown approved; owner browser check pending

## Acceptance criteria

- [x] Remove computer-opponent entry/path and opponent/format/best-of menus. Preserve reusable combat and shared renderer rather than duplicating them. Existing invitation/selection UI can remain until tickets06/07 refine it.
- [x] Connection tally begins0–0, counts each settled win exactly once, does not increment on draws, and persists through same-connection rematches without a target/series winner or saved records.
- [x] Both fresh confirmations start a new battle with existing seats/characters/connection, full health/clean reset, fresh shared deck/countdown and a new generation. No format/character changes between rematches or repeated invitation.
- [x] Active battle ignores Esc and has no quit prompt; labels above health are YOU and OPPONENT. Results Esc intentionally leaves and returns title; completed score stays visible for the remaining player.
- [x] Preserve authority, shared challenges, independent progression, contact effects, miss X, tracker and KO/draw clocks. Do not expand focus/hidden-window behavior.
- [x] Preserve reconnect grace/heartbeat. Confirmed mid-battle departure freezes only that seat, remaining player finishes then receives that battle win/departure result once. Between battles invent no result; both gone purges. Service/quota failure never fabricates a winner.
- [x] Bound and version protocol/persisted-state transition deliberately so old format/ready/progress claims cannot be interpreted as new actions. Restore or reject incompatible rooms honestly while retaining bindings, credentials, caps and Free plan.
- [x] Keep completed results on failure and keyboard return/recovery paths. No global battle rankings or solo submissions from battle.

## Verification

Extend authoritative room and friend setup/session tests for direct friend entry, idempotent score, draw, both-ready rematch/generation isolation, reconnect, departure and service-failure distinctions. No live-load or browser test project.

## Scope and traceability

Implements parent spec user stories 4, 37, 40, 41, 42, 43, 44. Parent spec and ADR0019 govern exact copy and behavior. No prototype gate. Existing full-screen, cheap-check, owner-browser and Free-only constraints apply.

## Implementation

Home enters friend play directly. Removed CPU wrapper, opponent/format menus
and visit win/loss counters; shared combat and arena renderer remain.
Connection-scoped tally counts each completed win once and retains score
through fresh both-ready rematches, draws and compatible restoration.
Characters stay fixed after the first battle. Active Esc is ignored; results
Esc leaves. Departure flags replace the old series-forfeit outcome; no result
is invented before a battle or on service failure.

Wire/persistence friend-2 deliberately rejects old rooms/format claims. Old
links must be recreated after deployment; no provider configuration, bindings,
limits, credentials or D1 changes. Existing invitation/selection UI stays
until06/07. Browser checks belong to owner.

Automated:268 game tests, TypeScript, assets/tools and root/prefix builds with
offline asset audits passed. Review/publication evidence follows.

Independent reviews againstc2c9602: spec0 findings; standards0 rule breaches
and1 low-priority naming/unused-CPU-presentation finding. Fixed by renaming
the shared renderer BattleArena, requiring its channel and removing unused
fallback/callback branches. Reviewer confirmed correction;24 focused battle
checks and TypeScript passed after cleanup. Browser/service checks not run.

Publication: source1ab36e5, workflow49710032420 check/deploy/publish succeeded.
Evidence: docs/evidence/flow-refinement.json ticket05. Owner acceptance pending.
Next recommended ticket06. Reload both clients/create a fresh link after this
protocol update; no configuration action required.
