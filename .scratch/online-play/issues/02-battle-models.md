# A convincing and manageable two-player battle

Labels: wayfinder:research
Parent: [Public launch, anonymous results and battle mode](../map.md)
State: Closed
Status: ready-for-human
Assignee: /root/battle_research
Blocked by: None
Completion: recorded 2026-12-12

## Question

Which minimal battle and networking model fits the existing keyboard game? Investigate shared-challenge pacing, damage variation/presentation, fairness, client/server authority, latency, pause/disconnect and anti-cheat tradeoffs. Compare deterministic skill-driven damage with cosmetic unpredictability versus actual bounded random damage. Use current first-party networking/game documentation and existing local gameplay contracts; do not imply Tekken itself uses random damage. Recommend options to discuss, not finalized mechanics. No implementation.

## Resolution comment — 2026-12-12

Primary-source networking research and current game inspection complete. User now chooses independent progress through a shared ordered deck; synchronized exchanges and volleys are not the preferred direction. Same seed alone cannot synchronize existing solo paths. Separate deterministic skill damage and cosmetic randomness; authority, latency, KO/deadline and disconnect policy remain undecided.

Research artifact: branch `research/battle-models`, commit `efaa2f2`, path `research/battle-models.txt`.
Pushed to origin; no PR or merge.
No app code, provisioning or browser checks. Human choices remain open.
