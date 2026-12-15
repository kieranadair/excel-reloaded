# 02: Character entrances and Officer K

**What to build:** Solo selection flows into the countdown with an avatar entrance and fixed spoken tagline; the Blade Runner-inspired character has the approved new name.

**Blocked by:** None (can start immediately).

Status: ready-for-agent
Type: feature
Completion: Not started
User acceptance: Breakdown approved; implementation not yet reviewed

## Acceptance criteria

- [ ] Display Officer K1:D6 and tagline Cells interlinked within cells interlinked wherever that character identity is displayed. Keep stable internal IDs and existing art/skin/theme.
- [ ] Remove browsing taglines and faint Esc Back caption. Solo selection retains keyboard arrows, Enter confirmation and Esc home.
- [ ] Confirmation fades other cards and moves the selected character toward its gameplay location, saying its one fixed tagline as speech during the entrance/countdown. No randomized entrance pool.
- [ ] Keep full three-second countdown, full solo round duration, countdown music start and fresh-key isolation. Presentation never determines combat correctness or uses playable time.
- [ ] Keep approved planar geometry and motions; expose a small reusable entrance presentation for friend selection, not another character renderer or art-production project.

## Verification

Extend existing session/event-clock checks only for entrance/countdown/input boundaries; use existing motion/asset checks and TypeScript. Appearance and movement acceptance remain owner browser feedback.

## Scope and traceability

Implements parent spec user stories 8, 9. Parent spec and ADR0019 govern exact copy and behavior. No prototype gate. Existing full-screen, cheap-check, owner-browser and Free-only constraints apply.
