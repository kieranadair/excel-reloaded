# 06: Invitation waiting screen

**What to build:** A host shares a three-minute invitation from a dedicated keyboard-only waiting screen, with reliable expiry and simple join/no-show recovery.

**Blocked by:** 05: Friend-only battles and running tally.

Status: ready-for-human
Type: feature
Completion: Implemented, independently reviewed and published
User acceptance: Breakdown approved; owner check pending

## Acceptance criteria

- [x] Home battle opens AWAITING CHALLENGER with Share this link with your opponent, visible invitation, 3:00 countdown and game-style C key. Copy is the only normal action; remove clickable copy controls.
- [x] C copies on the user gesture and briefly confirms COPIED! If blocked, automatically select read-only link and show PRESS CTRL+C TO COPY. Preserve native Ctrl+C and do not intercept the chord.
- [x] Authoritative invitation expiry is three minutes from creation, enforced on join and cleanup, not just a UI timer. Expose trustworthy expiry timing and handle late join/alarm/clock races. Keep joined-room idle/max life and resource caps.
- [x] Expiry shows CHALLENGER NO-SHOW, Enter NEW INVITATION, Esc BACK TO TITLE. Retry creates a fresh link/timer and retires old invitation; caps/errors offer exit rather than repeated creation.
- [x] Guest invitation opens join directly; PLAYER 2 HAS JOINED announcement moves both to selection. Full, expired and unavailable invitations have honest keyboard recovery.
- [x] No public lobby, matchmaking, paid fallback or polling service. Preserve seat capability handling and avoid exposing credentials beyond the invitation itself.

## Verification

Use room/request event-clock tests around exact expiry, join-before/at/after deadline, invalidated old link, retry caps and joined-room lifetime. Exercise copy/failure key routing through a narrow existing interaction seam if needed; no browser clipboard automation.

## Scope and traceability

Implements parent spec user stories 28, 29, 30, 31. Parent spec and ADR0019 govern exact copy and behavior. No prototype gate. Existing full-screen, cheap-check, owner-browser and Free-only constraints apply.

## Implementation

Dedicated host waiting page: server-derived countdown, gesture C copy and
selected read-only/native Ctrl+C fallback. No copy button or waiting escape.
Expiry is server-authoritative; cleanup broadcasts expiry before retirement.
Only confirmed unused-link expiry permits a fresh-attempt remount, with normal
capped admission. Failed creation/capacity offers exit, not automatic retries.
Both seats see PLAYER 2 HAS JOINED before selection. Existing selection and
combat remain for07/08. No network polling, binding/schema/plan changes.

Join/snapshot/alarm share roomExpiresAt. Joining before the boundary changes
to joined idle5min/absolute4h; joining at or after3min is refused. A departed
sole host retires the link after the existing grace. Copy promises/timers and
old transport callbacks are bounded by the current attempt/component lifetime.

23 focused room/request/connection/setup tests pass; full273 tests, assets,
tools, TypeScript, both builds and offline audits pass. No agent browser or
live service checks. Independent review/publication follows.

Independent spec/standards reviews againste9cedef througha30088b found0issues.
Published sourcea30088b: workflow49713031699 check/deploy/publish succeeded.
Evidence: docs/evidence/flow-refinement.json ticket06. Owner check pending.
Next recommended ticket07. No configuration action required.

## Owner-reported entry crash

Owner: “When I open the 2 player mode it sends me to a black screen.”
Reproduced with a cheap actual-component static render, before connection
side effects: useState(performance.now) throws TypeError because React calls
that browser method without its Performance receiver. Fixed initializer to
() => performance.now(). New FriendBattle.test.ts renders the actual waiting
page without DOM/network effects; red before fix, green after. No browser.
Hotfix274 tests/full checks and builds pass; reviewed and published by
workflow49715402143, source0d5ddfe. Owner recheck pending;06 is not yet
owner-approved. No provider, binding, expiry-rule or D1 changes.
