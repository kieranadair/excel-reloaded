# Battle presentation coordination

Status: ready-for-agent
Owner approved candidate 1 from the architecture review, then /implement.

Concentrate queued projectiles, paired avatar moves, visible elapsed time,
transient miss feedback and terminal contact/KO/results sequencing behind
one battle presentation module used by the existing computer/friend screen.
The renderer consumes its snapshot. Keep health, outcomes, transport, input,
background rotation and audio ownership unchanged.

Preserve ordinary 450ms flight, authored signature launches plus 800ms flight,
the bounded 12-effect queue, damage/callout at contact, 120ms terminal cushion,
650ms charge, 1000ms ejection, 450ms settle and draw sequencing.
Preserve focus behaviour: effects suppressed while unfocused/hidden, transient
effects cleared on blur/focus, no backlog, terminal visible-clock pose resumes.
Keep same-index avatar/payload pairing and independent cosmetic randomness.
No geometry redesign, move catalogue migration, solo cleanup or shortcut edits.

Agreed test seam: deterministic battle presentation event/clock interface.
Cover overlapping ordinary/special attacks from both seats, paired moves,
duplicate snapshot observation, final contact before KO, delayed results,
draw and hidden-effect clearing/resumption. Retain existing payload/playback tests.
Run cheap automated checks; browser/visual checks remain owner-owned.

Browser Ctrl+PageUp/PageDown conflict remains parked separately under
.scratch/browser-shortcuts/. No change to unfocused-window FX policy (YAGNI).
