# 03: Play from the arcade title through the countdown

**What to build:** Deliver a working keyboard-only title -> character selection -> 3,2,1,GO -> 90-second round and results -> selection replay loop, initially using the original avatar. Single Player works; Multiplayer is disabled/Coming Soon. Use the agreed mouse joke on both screens, arrows/Enter and fresh-key boundaries; Enter on selection starts music and countdown, not the timer early. Keep existing pause/focus/audio guards. Original-only selection is an intermediate verifiable slice; eight-character population follows 04/05. Cheap event/clock/audio tests and user keyboard/audio checks.

**Blocked by:** None (can start immediately).

**Status:** ready-for-human

**Completion:** implemented; pending user keyboard/audio/appearance acceptance

**User acceptance:** pending; required appearance/move gates are never implied by ticket approval.

## Acceptance criteria

- [ ] Single Player is default; disabled Multiplayer — Coming Soon cannot start a game or network operation.
- [ ] Both title and selection show the agreed Arrows to choose. Enter to start. Mouse? Wrong department. text; arrows/Enter control selection without mouse activation or an extra Start button.
- [ ] Demonstrate title -> original-character selection -> large three-second 3,2,1,GO -> full 90-second round; only the original avatar is required for this slice.
- [ ] Enter on character selection starts randomly selected music at countdown start; selection/results replay navigation alone does not. Preserve pause/resume/focus handling, lazy loading and result fade.
- [ ] Fresh Enter on existing results returns to selection; held/repeated/composing input cannot advance twice or complete the first challenge.
- [ ] Add focused event/clock/fake-audio tests for actual screen/time behaviour and give the user short keyboard/audio pass criteria.

## Working constraints

Follow the agreed specification and existing working rules. Self-explanatory code, no application Markdown; supporting evidence TXT/JSON. Cheap automated behavioural checks only. All browser/visual/audio checks belong to the user. Preserve full-screen gameplay, prototype and asset provenance. Record automated evidence, actual feedback and pending checks separately.

## Implementation evidence — 2026-12-11

Small session controller owns title/selection/round navigation and fresh menu keys. Initial countdown uses the round clock seam without consuming gameplay time. Original Max Cells selection only; expanded characters remain in tickets 04/05. Music uses the session playback contract to distinguish initial and resume countdowns. No new persistence.

Automated: npm run check passed: 119 tests across nine files, TypeScript, production builds and offline root/subdirectory asset audits. No agent browser or visual checks.

User checks pending (full-screen Windows Edge/Chrome as practical):
1. Title arrows highlight Single Player/disabled Multiplayer; Enter on Multiplayer is inert. Single Player Enter opens Max Cells selection; mouse does not activate menu choices.
2. A fresh Enter starts music and full-screen 3,2,1,GO, followed by 90 seconds. Holding Enter does not advance twice or answer a prompt. Existing Music/Sounds/FX controls still work.
3. Switch away during startup, then resume: full playing time remains. Pause during play: music stops and resumes at the same position after the resume countdown.
4. At round end music fades; Enter returns to silent selection. Another fresh Enter starts a new track/countdown. Escape on selection returns to title.

Appearance/motion/audio acceptance is pending actual user feedback. Existing results card is intermediate; the new results reveal belongs to ticket 07.

Static reviews against 528d3b0: no blocking standards or spec findings. Two maintainability suggestions addressed: derive GO display from configured duration and share the character name/tagline configuration. No browser checks performed.

Published public version26 successfully; source 94189a2, hosting source aee697d4fd7f8f980aa5cb3c650f70fdd230b6ea. Native deployment succeeded; user acceptance still pending. Exact deployment details in docs/evidence/release.json.
