# 04: Integrate approved figures into selection and gameplay

**Type:** feature

**What to build:** Use the approved articulated figures consistently in
character selection and live rounds. Route existing presentation events
through the new figures without changing character choice, gameplay or the
reward rhythm. Keep Max's current figure and choreography intact.

**Blocked by:** 02 — Nia and Rhea dance proof; 03 — Remaining five dance performances. Both require recorded movement approval.

**Status:** ready-for-human

**Completion:** implemented and public version35 published; light play-through acceptance pending

**User acceptance:** ticket breakdown approved 2026-12-12; integrated play-through pending

- [x] Each selected figure matches its live-round appearance and uses only approved art/choreography.
- [x] Existing idle, input, success, miss and milestone reactions remain wired correctly.
- [x] Six signatures per character retain multiplier-increase triggers, cosmetic randomness and repeat avoidance.
- [x] Pause/focus freeze and resume animation; presentation event identity still controls restarts.
- [x] Captions, catchphrases, point flares, effects and themed-run feedback remain functional.
- [x] Gameplay, scoring, timing, challenge sampling and Max remain unchanged.
- [x] Retain existing public character-reaction coverage; add focused tests only for changed observable behaviour.
- [x] Run cheap relevant tests, TypeScript and build/asset checks; no browser automation or coordinate/CSS-mirroring tests.
- [x] Ask for a light user play-through; record feedback separately from automated evidence.
- [x] No application Markdown, backend, new mode, beat detection or preview site.

## Comments

All seven appearances and power sets approved before integration. Stable
layered SVG geometry and20fps motion/effect samples are bundled locally.
New two-second presentation clock preserves signatures through ordinary
input, yields to misses and freezes on pause/hidden state. User explicitly
approved three cheap event/clock tests; all pass. Original Max renderer
and choreography retained. User requested display rename0.08 to0.07; keep
approved art/moves and stable internal id0-08. No gameplay changes.

Integrated npm run check passed:196unit tests across17files; current/retained
asset checks,5publishing helper tests, TypeScript, root/prefix builds and
offline URL audits passed.36buildfiles/43references/14audio. Max renderer
function verified identical to approved baseline. No browser checks.

Review found duplicated timing values; clip selection/duration now comes
from one character-motion boundary consumed by both renderer and playback.
Focused reaction/playback9tests pass; post-review root/prefix builds and
offline audits passed. No further behavioral changes or browser checks.

Version35 native deployment succeeded 2026-12-12. Exact release IDs and
archive evidence: docs/evidence/release.json. No browser verification by
agent. Final ticket05 remains blocked on the agreed light play-through.
