# EXCELRELOADED resume

Battle presentation coordination extraction implemented and reviewed. Source:
src/presentation/battle-presentation.ts; shared computer/friend screen consumes
its effect queue, paired reactions, visible clock, miss feedback and KO gate.
Existing timings, geometry, combat and focus policy preserved. Owner chose
YAGNI: no change for visible but unfocused windows. No browser checks performed.

Verification: initial253game tests/30files, TS/root+prefix build audits passed.
Six focused tests/TS pass after review fix; both reviews now clear. Final CI /
publication pending. Evidence docs/evidence/battle-presentation-cleanup.json.
Spec archived in Git db58cb9 under .scratch/battle-presentation/.
Next: finish source push/CI and record release, then visual uplift when requested.

PARKED (do not implement during cleanup): browser Ctrl+PageUp/PageDown tab
switching conflict; .scratch/browser-shortcuts/issues/01-browser-tab-shortcuts.md.
Removing affected challenges is proposed, not decided.

Current published source remains6c99193/run49473102262 until CI confirms newer
publication. Canonical release docs/evidence/release.json. Previous online round
owner-approved; no fresh visual acceptance claimed. Tools/navigation in
DEVELOPMENT.txt; constraints WORKING_RULES.txt; product DESCRIPTION.txt.
Workers FREE; battle-v1 SQLite binding/flag active. Keep resource bindings and
migration for rollback. Never inspect secrets or roll D1 data back.
Recovery CF_ACCEPTED_RUN_ID=49464952686/archive16843967577.
