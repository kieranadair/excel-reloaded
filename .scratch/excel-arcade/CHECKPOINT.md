# EXCELRELOADED resume

12 implemented31e70aa; review fixes73cb0ff/3e0af4d. Both reviews clear.
19focused lifecycle/transport tests+TS after fixes. PUBLISHEDf2b3978/
run49464642351:full248tests/29files +check/deploy success; archive16843932172
verified retained. Live capability enabled:false. No agent browser checks.
PUBLIC FRIENDS STILL DISABLED/unbound. No provider/account provisioning.
Next OWNER: docs/setup/09-PUBLIC-FRIEND-BATTLES.txt verifies Free plan, pins a
friend-capable retained checked run, adds BATTLE_ROOMS SQLite binding+battle-v1
migration+FRIEND_BATTLES_ENABLED=true to production config, normalCIdeploy.
No new secret/D1 change. Guide includes exact rollback flag and short checks.
12 issue/evidence: .scratch/online-implementation/issues/12-battle-reconnect-release.md;
docs/evidence/friend-battle-release.json. Browser/owner acceptance pending.

Room lifecycle:10s grace;12s silence lease from hibernating ping timestamps/
last authenticated message. Reconnect retires own stale socket, broadcasts
both seats, restores authoritative snapshot with no held/pending inputs.
Heartbeat every4s independent of snapshot frequency. Missing claimACK10s/
128pending fails no-result. Server error aborts BOTH seats; no fake forfeit.
Confirmed departure freezes only that seat. Finish existing battle then
series forfeit; between battles no invented win; both gone purges/no winner.
Join/socket directory4096/day,20/min240/hour/digest; seat6/min60/room.
128newrooms/day;4/min32/hour/digest. No bot takeover/accounts/key logs/history.
Restore refuses old Worker without BattleRoom export after binding activation.

11 published3d2ddd2/run49452909371 (241tests), CPU series1/3/5 default3.
Temporary score; draws unchanged; same-connection ready/rematches.
Public https://excel-reloaded.kieran-adair.workers.dev/
Old recovery49291272719 SOLO ONLY; guide09 replaces it before activation.
RESULTS_SECRET underscore works; never inspect value. No D1 rollback.
WORKING_RULES: cheap checks; browsers owner/fullscreen; Free hard A$20–25.
