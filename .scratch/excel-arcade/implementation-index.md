# Excel arcade implementation tickets

Approved nine-slice breakdown, published 2026-12-09; user-requested layout follow-up added 2026-12-10. Each linked file is a separate implementation ticket with acceptance criteria and explicit blockers. Existing decision tickets 01–10 are preserved; implementation numbering continues at 11 to avoid collisions.

[Build-ready spec](spec.md) · [Approved architecture](architecture.md) · [Prototype](prototype/play.html) · [Latest screenshot](prototype/screenshots/08-arcade-reference-pass.png)

| Ticket | Blocked by |
| --- | --- |
| [11: Play a complete round with chords](issues/11-play-complete-chord-round.md) | None |
| [12: Play ribbon-sequence challenges](issues/12-play-ribbon-sequences.md) | 11 |
| [13: Build formulas through keyboard input](issues/13-build-keyboard-formulas.md) | 11 |
| [14: Expand the finance shortcut catalogue](issues/14-expand-finance-shortcuts.md) | 12, 13 |
| [15: Complete the six-formula catalogue](issues/15-complete-formula-catalogue.md) | 13 |
| [16: Add escalating difficulty and themed runs](issues/16-difficulty-and-themed-runs.md) | 14, 15 |
| [17: Deliver the arcade character celebrations and audio](issues/17-arcade-avatar-audio.md) | 11 |
| [18: Deliver interchangeable rave backgrounds](issues/18-interchangeable-rave-backgrounds.md) | 11 |
| [21: Improve input hints and formula flow](issues/21-improve-input-hints-and-formula-flow.md) | 14, 15 |
| [20: Refine the final gameplay layout](issues/20-refine-final-gameplay-layout.md) | 16, 17, 18, 21 |
| [23: Make chord highlights follow held keys](issues/23-live-chord-key-highlights.md) | 11 |
| [19: Finish focused compatibility checks and gameplay tuning](issues/19-targeted-checks-and-tuning.md) | 14, 15, 16, 17, 18, 20, 23 |

**Tickets11–18 are implemented. User acceptance is recorded for17audio/avatar and18final ten-pattern backgrounds; latest18feedback: “This works really well. ALl pass.”** The user also validated the ribbon flow. Ticket21 is implemented with user playtest pending. User approved the integrated boxed presentation. Ticket20 layout refinement is now implemented with user visual feedback pending; next19 (final focused checks) after that feedback; follow the declared blockers. This index is navigation, not a combined ticket or implementation completion report.

Only the chosen Split deck is maintained during implementation. Layout refinement is scheduled as 20 after 16–18 and21, then final verification 19. Historical A/C screenshots remain reference material.

## Deferred follow-up

[22: Expand music library with13unique user-selected tracks](issues/22-expand-music-library.md), blocked by19. Explicitly scheduled after this round, not part of20/19.

Ticket23 was added as a user-reported patch during20 and is implemented alongside it; both await focused user feedback before19.
