# 07: Shared character selection

**What to build:** Friends see each other choosing, lock in with Enter, watch their fighters enter the arena and automatically start together.

**Blocked by:** 02: Character entrances and Officer K; 06: Invitation waiting screen.

Status: ready-for-human
Type: feature
Completion: Implemented, reviewed and published
User acceptance: Owner approved shared selection and roster/spacing correction

## Acceptance criteria

- [x] Host defaults Max Cells, guest Officer K1:D6. Grid shows own yellow highlight and rival cyan highlight live; shared choice shows both clearly. Duplicate choices legal; preserve alternate battle costume.
- [x] Send bounded sequenced selection updates through current friend setup channel; each seat controls only itself. No exclusive locks, key streams or frame broadcasts.
- [x] Fresh Enter locks selection and presents its fixed tagline during entrance. Local avatar moves top-left toward fight location; rival appears right when rival locks. Reuse ticket02 entrance machinery without leaking a solo round.
- [x] Grid remains visible after lock-in with the local box locked and live rival highlight. Bottom text is CHALLENGER SELECTING… for the waiting player and ENTER TO LOCK IN for the unready player. No extra Start confirmation or change/unready action after lock.
- [x] Both entrances precede shared authoritative countdown; animation callbacks cannot decide combat time or start one player early. Music preserves countdown semantics and gesture unlocking.
- [x] No Esc action in shared selection. After confirmed departure/grace show CHALLENGER CLOCKED OUT with Enter BACK TO TITLE. Reconnect restores selections/readiness, blocks stale keys and avoids replaying ready/entrance/gameplay actions.

## Verification

Extend friend selection/room event-clock tests for defaults, mirrored views, duplicate choices, live configure ordering, lock/readiness, synchronized start and reconnect/departure. Use existing motion/assets checks; no agent visual checks.

## Scope and traceability

Implements parent spec user stories 32, 33, 34, 35, 36. Parent spec and ADR0019 govern exact copy and behavior. No prototype gate. Existing full-screen, cheap-check, owner-browser and Free-only constraints apply.

## Implementation evidence

Live bounded choices, immutable lock-in and server-timed entrances precede
the full countdown. Shared CharacterEntrance supports local left/rival right;
reconnect restores lock-in without replay. friend-3 retires incompatible rooms
without binding/schema changes. Focused tests26; full suite276/30files, assets,
tooling, typecheck and root/prefix offline builds pass. Independent spec review:
no remaining findings. Standards: one channel-activation duplication removed.
Owner visual/audio check pending; no agent browser or live service checks.

Published source befec79708ec46120c9447006b451f3c0fb5599e via checked workflow 49717429400.
Owner acceptance remains pending. Reload both clients/create a new invitation.

## Owner visual correction

Keep the full roster visible after lock-in so the ready player sees the
challenger moving their selection. Keep the selected fighter above and its
box locked. Add white space between title, roster and bottom prompt. Remove
the READY block and redundant bottom CHOOSE YOUR FIGHTER copy.

Visual correction published: ee5bd650828cc706b233ffea5ba45c798549d0a9 / workflow 49720273557.
TypeScript,10 focused tests and full CI check pass. Owner check pending.

## Owner approval

“Approved checkpoint and I’ll compact you” — ticket07 and its visual correction
approved. Next implementation remains08. No new browser checks by agent.
