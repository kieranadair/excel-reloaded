# 23: Make chord highlights follow the keys currently held

**What to build:** Correct the misleading sticky highlights reported during ticket20. Each required chord key lights only while physically held and eligible; releasing a key unlights it without a miss. Only holding the entire chord together completes the prompt.

**Blocked by:** 11: Play a complete round with chords (implemented).

**Status:** ready-for-human

**Completion:** completed and accepted by user, 2026-12-10 (public version24).

## Acceptance criteria

- [x] Live standalone chord highlights derive from held, nonblocked physical codes, normalising left/right modifiers. Released keys unlight; prior taps are not displayed as held.
- [x] Apply the same per-key cue within the current ordered compound-chord step. Previously completed ordered steps retain logical progress.
- [x] Preserve the existing simultaneous-hold recognizer, wrong-key misses, pause tracking reset, fresh-key protection and completion hold.
- [x] Cheap controlled keyboard regression: tapping correct keys separately produces no miss and no points; overlapping them completes cleanly.
- [x] User checks press/release lighting, held modifier variations, simultaneous completion and no miss on release in the public game.

## Comments

2026-12-10: User requested this patch in the current round. Implemented06da6ab. Cause: hints used historical acceptedKeys instead of live heldCodes; recognition already required overlap. Added one keyboard-boundary regression,21targetedtests/typecheck/build passed. No new browser sweep. Schedule alongside20 before19; deferred music22 remains after19.

2026-12-10: Published existing public Site version17. Spec/standards reviews clear after live-chord patch. User visual feedback remains pending; see implementation record.

2026-12-10 final acceptance: User: “All looking good. Finish this ticket.” Current publicversion24 accepted. Ticket20 and its input/chord follow-ups are complete. No fresh exhaustive native certification claimed. Ticket19 is next when requested; music22 remains deferred until after19.
