# 17: Deliver the arcade character celebrations and audio

**What to build:** A player gets expressive avatar moves, large animated score gains, screen-wide celebrations and the selected soundtrack with replaceable default sounds.

**Blocked by:** 11: Play a complete round with chords.

**Status:** ready-for-human

Spec: [Excel arcade — solo first release](../spec.md).

- [x] Use the established arcade references for the avatar/HUD/typography; research suitable royalty-free assets and procedural code rather than creating every asset from scratch. Retain adopted source/license notices.
- [x] Connect accepted-input, completion, miss and streak/run presentation milestones to avatar actions, giant X, rapidly climbing score display and original escalating callouts. Screen-wide major callouts intentionally cross the viewport only for earned streak/achievement milestones. Do not show them on every completion; keep ordinary point/cell/avatar feedback small and avoid the key area. Do not replay the same callout on resume.
- [x] Keep delayed changed-cell glow/sparkles visible during the existing 1.1-second success hold. Decorative animation never blocks correctness or changes deadlines.
- [x] Use the downloaded user-selected Pixabay Acid Breaks track and suitably licensed default sounds; start playback after user interaction and provide audio controls. Music provides atmosphere, never required rhythm timing.
- [x] Keep music, sounds and character/effect assets replaceable via a small configurable asset layer; do not hardcode choices into recognition/scoring.
- [x] Save sound/effects preferences in the browser only; never save personal bests/history. Reduced FX removes major movement/flying text while retaining readable progress and identical scoring/hold timing.
- [x] User playtest: verify representative event-to-feedback wiring, asset loading in Edge, audio controls/preference reload and energy/readability. Technical implementation and fast checks complete; human acceptance pending.

## Implementation

Implemented in `5d2bdc6`; replacement-art reaction follow-up `6da97ef`. Verification and the short user checklist are recorded in `../implementation-17.json`. No broad browser checks run, per latest testing policy. Prototype preserved.

User feedback (2026-12-10): “All pass.” All listed ticket17 playtest criteria accepted.
