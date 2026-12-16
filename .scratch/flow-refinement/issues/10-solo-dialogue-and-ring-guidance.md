# 10: Solo speech bubbles and persistent five-move guidance

**What to build:** Make character dialogue feel spoken and keep the five-move run objective visible after its introduction.

**Blocked by:** None. Queued follow-up; implement after the current flow tickets.

Status: ready-for-human
Type: feature
Completion: Implemented, independently reviewed and published
User acceptance: Requested directly after approving ticket03

## Acceptance criteria

- [x] Solo gameplay avatar lines appear as speech bubbles near the top/head of the avatar, replacing the text underneath it. Preserve the existing themed line pools, occasional cadence and reaction/move triggers.
- [x] Speech stays readable and visibly associated with the character on full-screen laptop/monitor layouts, without covering the score, prompt or run information. Preserve the existing rave style and character art.
- [x] During a five-move themed/ring challenge, keep a concise “GET ALL 5” objective directly under the run/challenge name in its right-side display. Make the requirement to complete all five cleanly clear.
- [x] The objective persists throughout the active run. The existing flashing introduction may retain the same instruction, then yield to the persistent display.
- [x] Persistent guidance follows the existing completed/broken run lifecycle and counter. Scoring, five-clean rewards, challenge recognition and ring failure rules are unchanged.

## Verification

Use existing reaction/run event checks only if behavior changes. TypeScript/build checks and owner feedback for bubble placement, legibility and persistent run guidance. No agent browser checks or copy/style mirror tests.

## Source

Owner: “Avatar lines should move to appear as speech bubbles… near the top rather than underneath”; “get all 5” should move under the challenge name on the right and persist after the flashing introduction.

## Implementation

Solo-only speech option anchors existing dialogue above the actor; shared
entrance/battle/results defaults remain unchanged. CSS reserves headroom for
the bubble and existing run badge. GET ALL5 appears beneath the run name
throughout the flawless active run; awarded/broken feedback uses the existing
state and collapse animation. No event/cadence/scoring/lifecycle change.
No cosmetic mirror tests added per ticket. TypeScript passes; owner checks
bubble placement/legibility and objective persistence. No agent browser checks.

Verification:280tests/31files and full check passed (assets/tools/type/root+prefix
audits). Spec/standards reviews:0 findings each. Source 5fdf13afe80b988b37ce6f880730b39eb223ad06
published via workflow 49727102492; check/deploy/publish step success.
Owner placement/legibility check pending.
