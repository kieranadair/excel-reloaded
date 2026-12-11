# 02: Repeat insertion for two rows or columns

Status: ready-for-agent
Completion: implemented; focused checks passed
User acceptance: version34 accepted 2026-12-11, “Looks good”

Blocked by: None.
Deliver: select one axis once, then Ctrl+Shift+Equal twice, showing one
insertion before the second. Include reusable intermediate sheet snapshots
only where needed by this slice; do not create a prefactoring-only ticket.
Accept: row/column variants both available; no selection-extension arrows;
held modifiers allowed; release/re-press Equal required; autorepeat ignored;
no score after first insert; second completes once; existing single-insert
and select/delete conventions preserved.

All work follows the approved parent specification and WORKING_RULES.txt.
