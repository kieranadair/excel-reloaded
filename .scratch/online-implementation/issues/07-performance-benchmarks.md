# 07: Performance benchmarks

Status: ready-for-human
Assignee: /root
Completion: Implemented, published; live read endpoints verified200
Owner acceptance: Setup reported successful; secret-name correction completed; no new visual acceptance claimed
Blocked by: None;05/06 accepted
Spec: ../../online-play/spec.md

## Scope

Recent observed distributions for overall solo score, formula/shortcut clean
completions per active minute and finer existing catalogue classifications.
Five shaded quintiles and player marker;100 eligible samples per chart,
otherwise Benchmark building. Same current90second cohort, ties share estimated
placement; no invented population or normal-distribution fit. Local result may
compare without falsely claiming acceptance. No-exposure categories omitted.

## Delivery

Scheduled bounded aggregation to a cached snapshot; reads never rebuild or
scan raw history. Thirty-day summary retention and protected removal apply.
Owner gets one standalone migration/setup TXT guide. Cheap existing event/
request/aggregation tests; all browser appearance/keyboard checks owner-only.

## Evidence and handoff

Source edf1224. Full check208 unit tests +tools/assets/builds passed; Worker
dry run passed. Evidence docs/evidence/benchmark-preparation.json.
Owner follows docs/setup/07-PERFORMANCE-BENCHMARKS.txt for migration0002 and
first scheduled refresh; no remote migration or browser checks by agent.

Review: Standards no findings. Spec found no-exposure main category cards
should be omitted; filtered by positive local work time before finalizing.

## Checkpoint2026-12-14

Owner: “All successful.” Record as reported setup/check success. GitHub Check
49294781957 (9230a85) failed retention: pinned archive expired/missing, deploy
skipped. Retained successful release49291272719 (f0c1241) is the replacement
pin. Owner must set CF_ACCEPTED_RUN_ID to49291272719, then rerun latest-main
Check. No code defect indicated. Live benchmark acceptance remains distinct.

## Follow-up2026-12-14
Owner confirmed pin fix. Check49296261316/source31251a7 check, deploy and
Publish checked static game succeeded. Direct HTTP GETs to leaderboard and
benchmarks return503 "Shared results unavailable. Solo play is ready."
This is the pre-query configuration gate, not a missing snapshot diagnostic.
Runtime secret/bindings cannot be inspected by this agent. Exact owner steps
added to guide07; no resource provision, secret change or browser automation.

Diagnostic7197c1e/Check49402357081 published successfully. Both live endpoints
return RESULTS_SIGNING_UNAVAILABLE. Enabled flag/D1 presence pass; active
runtime secret absent/short. Owner must save/deploy original runtime secret
per guide07; no secret value inspected, no database modification.209 tests,
fullcheck and two independent reviews passed; no browser QA.

## Runtime resolution
Owner identified secret name RESULTS-SECRET (hyphen), corrected it to
RESULTS_SECRET (underscore), and deployed. Fresh live HTTP reads now200 for
leaderboard (empty entries) and benchmarks (valid zero-sample snapshot).
No secret value inspected; no additional migration or browser checks.
