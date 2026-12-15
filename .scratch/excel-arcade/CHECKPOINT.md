# EXCELRELOADED resume

Round CLOSED and owner-approved: “All approved.” Visual uplift deferred to
separate future tickets; none created/authorized yet. No implementation queue.
Current accepted runtime4cacb57/run49470564962:248tests/29files, fullcheck and
deploy passed. Public friend capability enabled. Two scripted live clients
passed join/shareddeck/ready/damage/reconnect/KO/rematch/Quit/frozenforfeit.
Join503 fixed by fresh internal POST after empty-body validation; regression
uses zero-byte body. No visual/actual keyboard/audio verification claimed.

Next: discuss/spec a separate visual-uplift round when owner requests it.
Retro proposals in docs/evidence/online-round-retro.json: bounded opt-in live
service smoke; skip docs-only deployments/artifact pruning. Not implemented.
WORKING_RULES defaults unchanged; the live verification exception was one-off.

Navigation: DESCRIPTION.txt current behaviour; DEVELOPMENT.txt code map;
GLOSSARY.md terms; ADR0009–0018 decisions; setup01–09 operations; release.json
approval and current publication. Closed scratch/spec/tickets archived in Git
afd802b; docs/WORKFLOW.txt explains recovery. Only this scratch checkpoint kept.

Workers FREE confirmed. BATTLE_ROOMS/BattleRoom SQLite +battle-v1 migration,
FRIEND_BATTLES_ENABLED=true; RESULTS_DB and RESULTS_SECRET unchanged.
Recovery CF_ACCEPTED_RUN_ID=49464952686/artifact16843967577. Integration cannot
edit Actions variables(403). Keep binding/migration; disableflag for rollback.
Restore requires friend-capable Worker, never D1 rollback. No paid fallback.
Public https://excel-reloaded.kieran-adair.workers.dev/
