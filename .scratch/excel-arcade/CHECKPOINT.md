# EXCELRELOADED resume

Battle presentation coordination cleanup COMPLETE, reviewed and published.
Source89c07fc/run49533225417: full CI check and deploy success;254game tests /
30files plus tool/asset/TS/root+prefix audits. Six new presentation tests cover
queue/move pairing, contact-before-KO, result gate, focus clearing, miss timing,
bounds and injectable cosmetic randomness. Both independent reviews clear.

src/presentation/battle-presentation.ts owns queue/paired reactions/visible clock/
miss feedback/terminal gate for the shared computer/friend battle screen.
Timings, geometry, combat, audio and focus policy preserved. Owner chose YAGNI:
no change for visible but unfocused windows. No browser checks performed or
new visual acceptance claimed. Evidence docs/evidence/battle-presentation-cleanup.json.
Spec archived in Git db58cb9 under .scratch/battle-presentation/.

Next product work: visual uplift when owner requests it. No active cleanup.
PARKED: browser Ctrl+PageUp/PageDown tab-switch conflict;
.scratch/browser-shortcuts/issues/01-browser-tab-shortcuts.md.
Removing affected challenges is proposed, not decided.

Canonical release docs/evidence/release.json. DEVELOPMENT navigation/tools;
WORKING_RULES constraints; DESCRIPTION product; ADRs decisions.
Workers FREE; battle-v1 SQLite binding/flag active. Keep resource bindings and
migration for rollback. Never inspect secrets or roll D1 data back.
Recovery CF_ACCEPTED_RUN_ID=49464952686/archive16843967577.
