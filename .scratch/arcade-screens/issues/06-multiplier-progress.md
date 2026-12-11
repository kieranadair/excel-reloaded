# 06: Show functional multiplier progress

**What to build:** Add slash-segment bar below streak/multiplier in the current gameplay HUD. Derive 5/5/10 stage progress from existing clean streak; preserve 1x/2x/3x/4x thresholds and scoring. Miss/timeout empties progress; recovered mistaken completion earns points without rebuilding. At 4x show full MAX while streak continues. Verify boundaries and resets with cheap existing event tests; user checks visual clarity. This can ship independently of new screens and characters.

**Blocked by:** None (can start immediately).

**Status:** ready-for-agent

**Completion:** not started

**User acceptance:** pending; required appearance/move gates are never implied by ticket approval.

## Acceptance criteria

- [ ] Show a readable slash-segment progress bar below the existing streak/multiplier display, derived from authoritative clean streak rather than a competing counter.
- [ ] Verify stage boundaries: streak 4=1x 4/5, 5=2x 0/5, 9=2x 4/5, 10=3x 0/10, 19=3x 9/10, 20+=4x full MAX.
- [ ] Only clean challenge completions fill progress; partial steps/individual keys do not. Miss/timeout resets to streak zero, empty bar, 1x.
- [ ] Finishing a challenge containing a miss still earns existing points without rebuilding; the next clean completion starts progress.
- [ ] Keep scoring, thresholds and higher-streak celebrations unchanged; add focused boundary/reset checks and user visual criteria.

## Working constraints

Follow the agreed specification and existing working rules. Self-explanatory code, no application Markdown; supporting evidence TXT/JSON. Cheap automated behavioural checks only. All browser/visual/audio checks belong to the user. Preserve full-screen gameplay, prototype and asset provenance. Record automated evidence, actual feedback and pending checks separately.
