# 10: Solo speech bubbles and persistent five-move guidance

**What to build:** Make character dialogue feel spoken and keep the five-move run objective visible after its introduction.

**Blocked by:** None. Queued follow-up; implement after the current flow tickets.

Status: ready-for-agent
Type: feature
Completion: Not started
User acceptance: Requested directly after approving ticket03

## Acceptance criteria

- [ ] Solo gameplay avatar lines appear as speech bubbles near the top/head of the avatar, replacing the text underneath it. Preserve the existing themed line pools, occasional cadence and reaction/move triggers.
- [ ] Speech stays readable and visibly associated with the character on full-screen laptop/monitor layouts, without covering the score, prompt or run information. Preserve the existing rave style and character art.
- [ ] During a five-move themed/ring challenge, keep a concise “GET ALL 5” objective directly under the run/challenge name in its right-side display. Make the requirement to complete all five cleanly clear.
- [ ] The objective persists throughout the active run. The existing flashing introduction may retain the same instruction, then yield to the persistent display.
- [ ] Persistent guidance follows the existing completed/broken run lifecycle and counter. Scoring, five-clean rewards, challenge recognition and ring failure rules are unchanged.

## Verification

Use existing reaction/run event checks only if behavior changes. TypeScript/build checks and owner feedback for bubble placement, legibility and persistent run guidance. No agent browser checks or copy/style mirror tests.

## Source

Owner: “Avatar lines should move to appear as speech bubbles… near the top rather than underneath”; “get all 5” should move under the challenge name on the right and persist after the flashing introduction.
