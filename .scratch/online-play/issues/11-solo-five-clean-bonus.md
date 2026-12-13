# Choose the solo five-clean bonus amount and accounting

Labels: wayfinder:grilling
Parent: [Public launch, anonymous results and battle mode](../map.md)
State: Closed
Status: ready-for-human
Assignee: /root
Blocked by: None
Completion: recorded

## Question

What fixed points bonus should each group of five clean solo completions earn,
and how should the next scoring version record it in results and benchmarks?

## Accepted direction — 2026-12-13

Owner requests this as an additional implementation in the next app round.
Remove multiplier and tiered streak categories; counter repeatedly reaches
five, gives popup/signature/fixed additive bonus, then starts another group.
No rising targets. ADR0012 records the policy and explicit supersession.
Exact bonus amount remains unchosen. Keep ordinary base/speed scoring and
separate themed-ring rules unless their change is explicitly agreed. Specify
simultaneous award accounting and old/new score cohort separation.
This is a planning question; do not implement before specification/tickets.

## Resolution — accepted Q13–Q15, 2026-12-13

Fixed bonus is 50,000 points per consecutive group of five clean completions.
Keep ordinary base/speed points without a multiplier. Themed-ring bonuses
remain separate; when both are earned on one completion, award each exactly
once, already included in the final score.

Owner replaces the proposed generic Five-clean bonuses × N summary: list earned
callouts in the existing accomplishments section using massive text, for
example MODEL MAYHEM +50,000. Keep the actual earned name/amount. Longest streak
may be displayed. Remove multiplier statistics and ranked streak categories.

ADR0012 updated with this outcome. New scoring-rules version separates new
scores/benchmarks from old multiplier cohorts. No app implementation yet.
