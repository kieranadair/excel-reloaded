# 12: Play ribbon-sequence challenges

**What to build:** A player follows AutoFit ribbon access one displayed step at a time, sees the sheet appear to resize and earns points through the normal round loop.

**Blocked by:** 11: Play a complete round with chords.

**Status:** ready-for-agent

Spec: [Excel arcade — solo first release](../spec.md).

- [ ] Add ordered recognition steps and the researched AutoFit path as reusable challenge content, with context, expected keys, time/point metadata and visual milestones.
- [ ] Display all required keys and highlight accepted steps/current step without moving the player to a separate input location.
- [ ] Wrong input retains accepted steps and breaks streak; repeated letters require distinct events and auto-repeat does not advance. Respect modifier release/carry-over.
- [ ] Illustrate the selected column and preset width change, retaining success flair/hold. Do not implement spreadsheet resizing semantics as a correctness condition.
- [ ] Mix chords and ribbon entries with equal entry weighting, fixture selection after entry selection and no immediate repeats. Ribbon default is 25,000 base points and 10 seconds.
- [ ] Exercise a correct path, wrong-letter recovery and representative repeat/modifier behaviour using existing research/keyboard evidence; add only targeted native checks if uncertainty remains.
