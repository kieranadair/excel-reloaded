# Choose friend invitations and computer opponents

Labels: wayfinder:grilling
Parent: [Public launch, anonymous results and battle mode](../map.md)
State: Closed
Status: ready-for-human
Assignee: /root
Blocked by: None
Completion: recorded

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

## Accepted discussion — Q7–Q10, 2026-12-13

Creator chooses series length and gets a share link. Both choose characters
and press Enter when ready; countdown starts once both are ready.

Computer opponent: one standard difficulty, varied timing and occasional
mistakes, runs locally without a multiplayer server. Difficulty settings are
a possible future development, not required for this release.

Connection loss: allow 10 seconds to reconnect while play continues. After
that apply departure rule; explicit Quit counts immediately.

Unused invitation expires after 30 minutes without a friend joining. Owner
also requests Fight again using the current connection after a round, avoiding
repeated invitation links. Exact between-battle versus new-series flow remains
to confirm. Quota/service failures remain distinct from opponent departure.

## Resolution — accepted Q11–Q12, 2026-12-13

Between battles, both press Enter to continue the series. After the series,
Fight again starts a fresh series on the existing connection. Retain characters
and format with an option to change them; reset series score and battle state,
not the current play-session counters. No repeated invitation links needed.

On multiplayer service failure, show Connection lost — no result recorded,
and offer solo or local computer battle. Do not treat a service outage as a
friend quitting. Preserve results already completed; no result for the failed
battle. Readiness, expiry, reconnect grace and standard local CPU decisions
above are accepted. Difficulty settings stay a future option, not scope.

Durable outcome: docs/adr/0014-solo-rankings-and-battle-series.txt. This closes
this decision; final technical details belong to the specification. Planning
only, no runtime or Cloudflare provisioning changes.
