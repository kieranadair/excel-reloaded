# Choose the battle experience

Labels: wayfinder:grilling
Parent: [Public launch, anonymous results and battle mode](../map.md)
State: Closed
Status: ready-for-human
Assignee: /root
Blocked by: [A convincing and manageable two-player battle](02-battle-models.md)
Completion: recorded 2026-12-13

## Question

What minimal battle pacing, win condition and attack/damage presentation feels like a fight while preserving readable Excel input and manageable complexity? How should challenges be shared?

## Discussion so far

User requires identical challenge order with independent progression and no
waiting. Make shared content apparent; no opponent keystroke stream required.
Damage, victory conditions, disconnects and entry flow remain undecided.

User Q9 accepts performance-driven damage, with cosmetic spectacle rather than
luck deciding outcomes. Party-game fun is the main differentiator. Exact damage
formula, match ending and entry flow remain open.

User Q11 rejects time limits: knockout at health zero only. Opponent leaving
should not stop play or give an abrupt win; explore bot continuation. The existing
90-second solo default is not a mandated universal duration. Public lobby/bot
entry is explored in its own child; cross-mode point eligibility likewise.

## Accepted answers — Q27–Q29, 2026-12-13

- Q27: Tune for roughly 2–3 minutes between evenly matched players. This is
  a pacing target, never a match timer; stronger players can win faster.
- Q28: Three attack strengths based on challenge execution window, so longer
  formula challenges hit harder than quick shortcuts. Clean completions and
  higher multipliers add a modest capped bonus. A completed themed ring launches
  a special attack. Damage is predictable; animations/projectiles/impacts vary.
  Exact damage and health values remain later tuning/specification details.
- Q29: Mistakes retain existing streak/ring reset without extra health loss.
  Incoming attacks reduce health without interrupting typing, obscuring the
  prompt or changing required keys. Characters take the visible impacts.

Next frontier: battle display/shared-order indication, pause/focus behaviour,
and authoritative close-finish policy. Bot/reconnect policy remains in its
own invitations/lobby/computer-opponents decision.

## Resolution comment — Q30–Q32, 2026-12-13

Core battle rules are accepted (Q27–Q29 above), with these decisions:
- Q30: Do not commit to the proposed layout. Compare options in a throwaway
  app first. Local player always appears left, opponent right on each client.
  Provide secondary palettes for every character when both choose the same
  one; opponent receives the alternate. Appearance approval remains open.
- Q31: Remove pause globally in the coming implementation. Solo timers keep
  running through focus loss/tab switching; battle uses waiting/bot rules.
  Closing a page does not promise a recoverable session. Clear held input
  on focus loss. This replaces the earlier solo pause/resume recommendation.
- Q32: Server owns health and knockout. Accepted attacks apply in server
  order; first knockout ends the match. In-flight cosmetic projectiles cannot
  reverse the result. Connection latency can affect extremely close finishes.
  Existing versus dedicated multiplayer animations/health bars is undecided.

Visual decisions move to Choose the battle presentation (prototype child).
Bot/search/reconnect policy stays in its existing child. No runtime changes.
