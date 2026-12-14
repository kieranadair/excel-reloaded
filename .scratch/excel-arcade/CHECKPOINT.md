# EXCELRELOADED resume

Updated2026-12-14. User confirmed recovery pin fix and /implement.
Publishing UNBLOCKED: Check49296261316/source31251a7 check, deploy and
Publish checked static game all succeeded. Retain fallback49291272719.
IMPORTANT: direct HTTP GETs to /api/leaderboard and /api/benchmarks both
return503 "Shared results unavailable. Solo play is ready." This exact text
is the pre-query gate in server/results.ts: RESULTS_ENABLED stringtrue,
RESULTS_DB binding, RESULTS_SECRET >=32chars. Source has first two. Agent
cannot inspect deployed runtime config/secret. Do not blame missing snapshot
or migration for this response. Detailed owner runtime check appended to
 docs/setup/07-PERFORMANCE-BENCHMARKS.txt. No browser automation.

Public https://excel-reloaded.kieran-adair.workers.dev/
07 source edf1224+9230a85,208 tests/fullcheck passed. Benchmark snapshots
30days,03:17/15:17UTC,100samples/chart,observed quintiles. Owner reported
migration/setup successful; runtime check now pending. Evidence:
docs/evidence/benchmark-preparation.json. No agent resource provisioning.

05/06 previously accepted: celebration -> required initials/country ->
highlighted board -> Enter results -> replay. Current shared API503 must
be resolved before claiming these still work. RESULTS_SECRET belongs only
in Cloudflare runtime, never GitHub/source/chat. Preserve original secret
where possible; replacement invalidates pending capabilities.

Tracker .scratch/online-implementation/PLAN.txt; spec .scratch/online-play/spec.md.
08 computer battles remains proposed. Read WORKING_RULES.txt, DEVELOPMENT.txt.
Cheap automated checks only; browser checks user-only. Free products, hard
A$20–25 ceiling. Codex WEB, CI credentials separate from agent credentials.
Restore never rolls D1 schema/data back. Guides01–07 docs/setup/.
Approved prototype prototype/battle-presentation91dc2f0 NEVER merge.
Preserve assets/provenance; ADR0010results,0013/0014battle.
