# 02: Character entrances and Officer K

**What to build:** Solo selection flows into the countdown with an avatar entrance and fixed spoken tagline; the Blade Runner-inspired character has the approved new name.

**Blocked by:** None (can start immediately).

Status: ready-for-human
Type: feature
Completion: Owner-requested entrance revision implemented and reviewed
User acceptance: Initial entrance rejected: avatar travelled off bottom-right. Owner supplied replacement sequence; revised browser feedback pending.

## Acceptance criteria

- [x] Display Officer K1:D6 and tagline Cells interlinked within cells interlinked wherever that character identity is displayed. Keep stable internal IDs and existing art/skin/theme.
- [x] Remove browsing taglines and faint Esc Back caption. Solo selection retains keyboard arrows, Enter confirmation and Esc home.
- [x] Owner revision: confirmation removes other avatars; selected card outline fades; avatar moves to viewport centre, performs an existing signature and says its fixed tagline. Only then does the full countdown begin. No randomized entrance pool.
- [x] Keep full three-second countdown, full solo round duration, countdown music start and fresh-key isolation. Presentation never determines combat correctness or uses playable time.
- [x] Keep approved planar geometry and motions; expose a small reusable entrance presentation for friend selection, not another character renderer or art-production project.

## Verification

Extend existing session/event-clock checks only for entrance/countdown/input boundaries; use existing motion/asset checks and TypeScript. Appearance and movement acceptance remain owner browser feedback.

## Scope and traceability

Implements parent spec user stories 8, 9. Parent spec and ADR0019 govern exact copy and behavior. No prototype gate. Existing full-screen, cheap-check, owner-browser and Free-only constraints apply.

## Implementation evidence

ArcadeAvatar remains the only renderer. CharacterEntrance receives measured
origin geometry and an external elapsed clock; solo uses the actual countdown.
Selection cards fade during the first550ms, arrival takes900ms, then the fixed
tagline appears. No animation callback affects gameplay. Stable rhea-decksheet
identity and art remain; current CPU setup is unchanged pending ticket05.

Focused session/audio checks:27 passed, including carried input and character
lock at900ms and the full90seconds after3000ms. TypeScript passed.
Integrated checks passed:255 game tests, asset/tool checks, root and prefix
builds and offline audits. Independent standards and spec reviews against
3f67fd7 each returned0 findings. Source reviewed through5dd300b.
Published in checked workflow49654626605; check/deploy/publish all succeeded.
Durable evidence: docs/evidence/flow-refinement.json, ticket02. No agent browser checks.

Owner check: confirm a character from different grid positions; cards fade,
character arrives at the game position and speaks during countdown. Check
Officer K identity and a replay, with no timing or layout interruption.

## Owner correction

Replace the sidebar flight with a separate centre-stage entrance before the
countdown: remove others, fade selected card, move to centre, perform an
existing signature and speak the fixed line, then3–2–1. The entry clock is
3400ms:350ms card fade,750ms travel,2000ms move plus300ms settling. Entrance
freezes when hidden; countdown/game remain continuous once started. Music
starts with countdown; initial confirmation unlocks playback. Gameplay uses
the original unwrapped ArcadeAvatar again. No animation completion callback.

Revised verification:29 focused session/audio tests;257 full game tests,
asset/tool checks, TypeScript and root/prefix builds plus offline audits all
passed. Spec review0 findings; standards review1 stale-description sentence
corrected. Reviewer confirmed documentation fix;0 remaining findings. Revised version
published by workflow49678028182: check/deploy/publish success. Owner revised
visual feedback pending; durable evidence records superseded version.
