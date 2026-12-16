# 08: Battle dialogue and expressive results

**What to build:** Battles use character-specific five-clean impact lines and end with expressive two-character results and obvious rematch readiness.

**Blocked by:** 05: Friend-only battles and running tally.

Status: ready-for-human
Type: feature
Completion: Implemented, independently reviewed and published
User acceptance: Breakdown approved; owner approved

## Acceptance criteria

- [x] Every five-clean special uses attacker-specific gameplay catchphrases instead of generic battle callouts; avoid immediate repeats and preserve cosmetic/gameplay random independence. Fixed tagline remains entrance dialogue.
- [x] Attack line is stable for both clients and duplicate snapshots, displayed over opponent at contact without changing signature/projectile pairing, damage timing or solo phrase cadence/callouts.
- [x] After existing KO choreography, show both avatars restored to results positions (local left, rival right) with winner celebrating and loser comically crying. No fake3D inversions or incoming-hit recoil.
- [x] Show prominent ROUNDS SCORE between characters with correct local/rival tally. Draw keeps approved collision/bounce then puzzled/subdued reactions, DRAW — RUN IT BACK and no increment.
- [x] ENTER · RUN IT BACK for both; confirmation displays READY! and opponent AWAITING CHALLENGER… until ready, visually matching selection readiness. Both confirmations reuse ticket05 rematch flow; held Enter never auto-readies the next battle.
- [x] Esc exits to title. Remaining rival sees CHALLENGER CLOCKED OUT, keeps completed score, cannot rematch and gets ESC · BACK TO TITLE. No extra series result or format controls.
- [x] Reuse existing celebrations and add only the small crying/subdued presentation if required. Preserve core KO clock and combat authority while strengthening results presentation.

## Verification

Extend battle-presentation/event-clock tests for stable themed phrase/contact association, repeat avoidance, finality and ready/result gates. Retain KO/draw/move tests; check assets/TypeScript and leave crying/celebration appearance to owner.

## Scope and traceability

Implements parent spec user stories 38, 39, 40, 42, 44. Parent spec and ADR0019 govern exact copy and behavior. No prototype gate. Existing full-screen, cheap-check, owner-browser and Free-only constraints apply.

## Implementation

Stable special ordinal and stateless cosmetic choices keep mirrored clients,
duplicate snapshots and restored presentation history consistent. Alternating
choice subsets avoid immediate repeats without replaying missed effects.
Protocol friend-4 rejects old rooms; bindings and migrations unchanged.
BattleResults restores both characters and exposes each ready state. Existing
KO clock, fresh-key gate, rematch authority and solo dialogue remain intact.
No agent browser checks. Owner check: themed contact line on both screens;
winner celebration/loser tears (draw puzzled); both ready states and Esc exit.

Verification:280 tests/31 files; full offline check and typecheck passed.
Spec/standards reviews:0 findings each. Published source a4a236b3a304595a045c73d889bf7e3d0048a401
via workflow 49723244353 (check/deploy/publish step success). Owner approved.

Owner approval: “Approved /implement” — ticket08 accepted.
