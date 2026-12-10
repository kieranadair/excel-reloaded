# 12: Play ribbon-sequence challenges

**What to build:** A player follows AutoFit ribbon access one displayed step at a time, sees the sheet appear to resize and earns points through the normal round loop.

**Blocked by:** 11: Play a complete round with chords.

**Status:** ready-for-human

Spec: [Excel arcade — solo first release](../spec.md).

- [x] Add ordered recognition steps and the researched AutoFit path as reusable challenge content, with context, expected keys, time/point metadata and visual milestones.
- [x] Display all required keys and highlight accepted steps/current step without moving the player to a separate input location.
- [x] Wrong input retains accepted steps and breaks streak; repeated letters require distinct events and auto-repeat does not advance. Respect modifier release/carry-over.
- [x] Illustrate the selected column and preset width change, retaining success flair/hold. Do not implement spreadsheet resizing semantics as a correctness condition.
- [x] Mix chords and ribbon entries with equal entry weighting, fixture selection after entry selection and no immediate repeats. Ribbon default is 25,000 base points and 10 seconds.
- [x] Exercise a correct path, wrong-letter recovery and representative repeat/modifier behaviour using existing research/keyboard evidence; add only targeted native checks if uncertainty remains.

## Implementation — 2026-12-10

Implemented in `fc89ff7`. AutoFit uses Alt → H → O → I, two authored fixtures selected after entry sampling, 25,000 base / 10s, ordered step highlights and ribbon milestones, selected-column width reveal, existing 1.1s hold. Chord behaviour, B default and milestone-only callouts retained.

Verification: 18 engine tests, typecheck/build, full-round browser flow, layout/callout checks, focused ribbon browser check. Repeated-letter recognition exercised with a small ordered fixture, not an extra launch entry. Prior Windows Edge evidence reused; Linux Chromium checks do not claim fresh native Windows certification. See `implementation-12.json`.

Review follow-up `21f3df7` makes ribbon illustration metadata content-owned and shares browser/error helpers. Both review axes report no remaining actionable findings. Exact AutoFit keys corroborated in `research/autofit-verification.json`; no new native Windows certification claimed. Published as existing public Site version 4.

## User playtest — 2026-12-10

“The game is looking good, and the ribbon function is working well.” This validates the public ribbon flow in the user’s setup; it does not claim a separate Excel execution test.
