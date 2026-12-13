# Choose friend invitations and computer opponents

Labels: wayfinder:grilling
Parent: [Public launch, anonymous results and battle mode](../map.md)
State: Open
Status: ready-for-human
Assignee: Unassigned
Blocked by: None
Completion: Not recorded

## Question

How should friend invitation links and explicitly chosen computer opponents work? Define invitation readiness/expiry, computer difficulty, brief connection-loss handling and hard quota failures. No public lobby, matchmaking, automatic computer fill or takeover. Preserve the owner’s departure rule: finish the current battle, then announce that the friend quit and the remaining player wins.

## Superseded discussion — Q14

User accepts computer fill and takeover with explicit explanations. A public
lobby should first try pairing real people; computer fill need not be instant.
If someone leaves, a computer takes over their remaining health and play
continues; tell the remaining player why. Example intent: "Opponent has left
... a bot is now playing" / "No opponent found ... matched with bot"; final copy
is not fixed. Link invitations and public matching remain in exploration.
Wait duration, computer difficulty, reconnect grace and quota failure policies
remain open. No requirement to stream opponent keystroke progress.

## Scope replacement — 2026-12-13

User explicitly removed lobby matching, computer fill and computer takeover.
Only play a computer or share a link with a friend. Best-of-three is default,
with single/best-of-five alternatives. Current battle continues after friend
leaves, then funny departure/winner message. Earlier Q14 policy above is
historical only. Series record/departure accounting lives in Compare scores
across solo durations and battles; do not reopen removed features here.

Records decision resolved: finish current battle after departure, award series
by forfeit, count only completed battles. No wins for unplayed battles.
