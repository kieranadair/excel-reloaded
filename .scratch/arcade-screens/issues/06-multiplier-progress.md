# 06: Show functional multiplier progress

**What to build:** Add slash-segment bar below streak/multiplier in the current gameplay HUD. Derive 5/5/10 stage progress from existing clean streak; preserve 1x/2x/3x/4x thresholds and scoring. Miss/timeout empties progress; recovered mistaken completion earns points without rebuilding. At 4x show full MAX while streak continues. Verify boundaries and resets with cheap existing event tests; user checks visual clarity. This can ship independently of new screens and characters.

**Blocked by:** None (can start immediately).

**Status:** ready-for-human

**Completion:** implemented; user visual/behaviour check pending

**User acceptance:** pending; required appearance/move gates are never implied by ticket approval.

## Acceptance criteria

- [ ] Show a readable slash-segment progress bar below the existing streak/multiplier display, derived from authoritative clean streak rather than a competing counter.
- [ ] Verify stage boundaries: streak 4=1x 4/5, 5=2x 0/5, 9=2x 4/5, 10=3x 0/10, 19=3x 9/10, 20+=4x full MAX.
- [ ] Only clean challenge completions fill progress; partial steps/individual keys do not. Miss/timeout resets to streak zero, empty bar, 1x.
- [ ] Finishing a challenge containing a miss still earns existing points without rebuilding; the next clean completion starts progress.
- [ ] Keep scoring, thresholds and higher-streak celebrations unchanged; add focused boundary/reset checks and user visual criteria.

## Working constraints

Follow the agreed specification and existing working rules. Self-explanatory code, no application Markdown; supporting evidence TXT/JSON. Cheap automated behavioural checks only. All browser/visual/audio checks belong to the user. Preserve full-screen gameplay, prototype and asset provenance. Record automated evidence, actual feedback and pending checks separately.

## Implementation — 2026-12-11

Added slash segments and readable stage count/next multiplier directly under streak/multiplier. Derives progress from authoritative clean streak; shared multiplier-stage logic now serves both scoring and UI, preserving original thresholds. No separate progress counter, scoring changes or new timers. MAX stays full beyond20 while normal higher-streak milestones continue.

Focused round-event checks cover 4/5,9/10,19/20,30, unchanged threshold awards, partial input, immediate miss reset, recovered-prompt points without progress, next clean completion, and timeout reset/full next deadline. No browser checks performed.

User checks pending: slash bar readable under streak/multiplier; one segment per clean completion; stage clears on reaching2x/3x, expands to10segments at3x, stays full MAX at4x; miss/timeout clears immediately and recovered prompt does not fill it. Check score panel/avatar spacing remains comfortable.

Automated evidence: npm run check passed with138 tests across eleven files; TypeScript, both production builds and offline root/subdirectory asset audits passed. No agent browser checks.

Static standards/spec reviews clear against352a050. Published public version31 successfully: runtime de24917a116f93eb5151eea1abb69631caa0e1eb; hosting cb2e14bdf639e148bebf1ba8a098c284dc742464. Native deployment succeeded; user multiplier readability/behaviour acceptance pending. Exact release IDs in docs/evidence/release.json.
