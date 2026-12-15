# 06: Invitation waiting screen

**What to build:** A host shares a three-minute invitation from a dedicated keyboard-only waiting screen, with reliable expiry and simple join/no-show recovery.

**Blocked by:** 05: Friend-only battles and running tally.

Status: ready-for-agent
Type: feature
Completion: Not started
User acceptance: Breakdown approved; implementation not yet reviewed

## Acceptance criteria

- [ ] Home battle opens AWAITING CHALLENGER with Share this link with your opponent, visible invitation, 3:00 countdown and game-style C key. Copy is the only normal action; remove clickable copy controls.
- [ ] C copies on the user gesture and briefly confirms COPIED! If blocked, automatically select read-only link and show PRESS CTRL+C TO COPY. Preserve native Ctrl+C and do not intercept the chord.
- [ ] Authoritative invitation expiry is three minutes from creation, enforced on join and cleanup, not just a UI timer. Expose trustworthy expiry timing and handle late join/alarm/clock races. Keep joined-room idle/max life and resource caps.
- [ ] Expiry shows CHALLENGER NO-SHOW, Enter NEW INVITATION, Esc BACK TO TITLE. Retry creates a fresh link/timer and retires old invitation; caps/errors offer exit rather than repeated creation.
- [ ] Guest invitation opens join directly; PLAYER 2 HAS JOINED announcement moves both to selection. Full, expired and unavailable invitations have honest keyboard recovery.
- [ ] No public lobby, matchmaking, paid fallback or polling service. Preserve seat capability handling and avoid exposing credentials beyond the invitation itself.

## Verification

Use room/request event-clock tests around exact expiry, join-before/at/after deadline, invalidated old link, retry caps and joined-room lifetime. Exercise copy/failure key routing through a narrow existing interaction seam if needed; no browser clipboard automation.

## Scope and traceability

Implements parent spec user stories 28, 29, 30, 31. Parent spec and ADR0019 govern exact copy and behavior. No prototype gate. Existing full-screen, cheap-check, owner-browser and Free-only constraints apply.
