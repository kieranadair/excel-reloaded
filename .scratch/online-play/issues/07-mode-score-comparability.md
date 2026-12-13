# Compare scores across solo durations and battles

Labels: wayfinder:grilling
Parent: [Public launch, anonymous results and battle mode](../map.md)
State: Closed
Status: ready-for-human
Assignee: /root
Blocked by: None
Completion: recorded

## Question

How can battles (untimed, human or computer opponents) remain eligible for global point rankings without making a longer match automatically better than a 90-second solo round? Decide separate boards/tabs versus normalized metrics, bot eligibility and whether alternative solo durations are in the initial spec or later.

## Discussion so far — Q13 and Q15

User accepts several leaderboards; no singular combined ranking required.
Comparative feedback, including category-average performance distributions,
is meant to be playful and useful, not a scientific assessment. Do not assume
scores are normally distributed or invent population data. Other solo durations
are deferred; the initial launch uses the existing 90-second solo default.
Record mode/duration/rules version so future comparisons can remain distinct.
Exact battle metrics and comparison presentation remain open.

## New direction from battle prototype feedback — 2026-12-13

User found top battle points redundant and requested their removal from the
demo. They suggest battle mode might not contribute to the points leaderboard,
instead tracking wins/losses against an opponent. This is a tentative revision
to earlier battle points eligibility, not yet resolved. Discuss scope of
win/loss records (match/session/local device, human versus CPU and privacy)
when resolving this ticket. No account or persistence change is implied.

## Accepted discussion — resumed 2026-12-13

Q1 accepted: shared points rankings and performance benchmarks are solo-only,
initially for 90-second rounds. Battle results show victory/defeat and match
statistics rather than contributing to solo rankings or benchmark populations.
This replaces the earlier proposed battle global-points eligibility.

Q2 accepted: keep battle wins/losses on the player's device, split between
human and computer opponents. No accounts or global battle leaderboard;
clearing browser storage can reset these records.

User additionally proposes exploring best-of-three and best-of-five alongside
single battles. A series tally is temporary match state; no database result
history is needed for that tally. Inclusion, record counting and bot-takeover
classification remain to settle. Transient authoritative room state may still
be needed for online coordination; this is distinct from stored result history.

## Accepted revision — Q3–Q5, 2026-12-13

Offer single battle, best-of-three and best-of-five, defaulting to best-of-three.
Each battle starts at full health with a fresh shared challenge list. Count
completed battles in local wins/losses; display the series winner separately,
without another lifetime counter. Show the temporary series score, initially
0–0, between the two health bars. No stored database series-result history.

Battle entry has exactly two options: computer opponent or friend invitation
link. Remove public lobby/matchmaking, automatic computer fill and computer
takeover from this scope. If the friend leaves, let the current battle play
out, then tell the remaining player their friend quit and they are the winner,
using funny copy. Do not reclassify friend battles as computer battles.
Whether departure also ends the unfinished series is the remaining question.

## Resolution — accepted Q6, 2026-12-13

Owner accepted: after friend departure, finish the current battle and award
remaining player the series by forfeit. Record the completed battle in local
wins/losses; do not invent wins for unplayed battles or add a lifetime series
counter. This resolves the remaining series/departure question above.

Accepted outcome: solo-only shared rankings and benchmarks; local human/CPU
battle records; temporary best-of-three (default), single or best-of-five
series. Friend link or explicit CPU, no lobby/fill/takeover. Durable decision:
docs/adr/0014-solo-rankings-and-battle-series.txt. Invitation readiness, brief
connection-loss handling, computer difficulty and quota failures stay with
Choose friend invitations and computer opponents. No production code changed.

## Simplification after resolution — 2026-12-13

Owner requests a simple counter rather than persisting individual player win
records. Keep human/computer counters for current play session only; no saved
battle history or cross-visit persistence. ADR0014 updated accordingly.
