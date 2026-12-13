# Choose the first specification scope

Labels: wayfinder:grilling
Parent: [Public launch, anonymous results and battle mode](../map.md)
State: Closed
Status: ready-for-human
Assignee: /root
Blocked by: [Choose the solo five-clean bonus amount and accounting](11-solo-five-clean-bonus.md), [Choose the battle presentation](10-battle-presentation.md), [Choose a launch and operating model](03-launch-and-operations.md), [Choose the battle experience](04-battle-experience.md), [Choose anonymous results and benchmarking](05-anonymous-results.md), [Compare scores across solo durations and battles](07-mode-score-comparability.md), [Choose friend invitations and computer opponents](08-invitations-lobby-bots.md)
Completion: recorded

## Question

Given the chosen operating model and explored feature tradeoffs, should the
first specification cover deployment only, deployment plus ranking, or all
three goals? What delivery phases and owner learning checkpoints make it
manageable within the hard A$20–25/month ceiling? Priorities are solo without
shared storage, rankings, then multiplayer. A partial specification is a valid
map destination; investigation does not commit us to implementing all features.

## Resolution — Q16–Q17, accepted 2026-12-13

One specification covers all three goals, delivered as playable stages:
1. Public solo: Cloudflare/domain/checked publishing, five-clean bonuses and
   global pause removal.
2. Shared results: solo leaderboard/benchmarks and local solo history.
3. Battle: local standard computer first, then friend links/series and the
   approved presentation/effects. Free-quota failures preserve offline/local
   modes; no paid overage allowed. Provisioning is not authorized by planning.

Owner configuration must use separate detailed files with exact steps,
expected outcomes and explanations for process transparency. Do not turn
configuration into a chat-led one-step-at-a-time lesson. Keep artifacts focused
on deployment/operation. Use plain TXT supporting files per working rules.

Separate learning asset: one authoritative 1–2 hour YouTube lecture on the
highest-value unfamiliar concept, not necessarily the current setup step.
Selected Harvard CS50 Web lecture Scalability and Security (Brian Yu), about
1h28, official course YouTube link https://youtu.be/6PWTxRGh_dk . Duration
verified from official subtitles ending 01:27:45; covers scaling, databases,
caching, failures, HTTPS, APIs and secrets. Source/course:
https://cs50.harvard.edu/web/2020/weeks/8/ . This is conceptual background,
not instructions to enable paid autoscaling or copy the lecture's framework.

Durable capture: docs/ONLINE_DELIVERY.txt. All decision children are complete;
next is the consolidated specification, followed by implementation tickets.
Technical constants/protocols/resource bounds are specification work, not an
invitation to reopen accepted user choices. No runtime changes made.
