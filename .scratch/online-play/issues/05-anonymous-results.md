# Choose anonymous results and benchmarking

Labels: wayfinder:grilling
Parent: [Public launch, anonymous results and battle mode](../map.md)
State: Closed
Status: ready-for-human
Assignee: /root
Blocked by: [Managed services within the learning and cost budget](01-managed-services.md)
Completion: recorded 2026-12-13

## Question

Which global scores and comparison results are worth storing, how are qualifying initials/location moderated, what submission trust and retention are sufficient, and what personal history stays local?

## Discussion so far

User wants lightweight fun comparison, not a scientific skill rating. Several
boards are fine. Consider averages/distributions for categories such as formula
entry. No account or server-owned personal history; personal records stay local.
Still decide submission qualification, initials/location moderation, accepted
round data/retention, minimum population and honest no-data presentation.

## Accepted answers — Q19–Q21, 2026-12-13

- Q19: Results show score, personal best, recent submitted-round percentile,
  and formula/shortcut performance comparisons. User requests bell-curve-style
  displays with quintiles for each. Use observed distributions rather than
  assuming a normal distribution; exact metric and sample threshold remain open.
  Show "Benchmark building" when there are insufficient results.
- Q20: Public top 100; top 10 large/prominent and remaining 90 smaller on the
  same screen. Qualifiers may optionally enter three initials and choose a
  country from a list. Offensive-initial filtering and owner removal accepted.
- Q21: Personal best and last 20 results stay in browser storage, no login.
  Anonymous round summaries contribute to global benchmarks. Only leaderboard
  qualifiers are asked for initials/country.

Next frontier: proportionate submission validation, retention/board period,
and minimum comparison sample. Cross-mode comparability remains its own ticket.

## Accepted answers — Q22–Q24, 2026-12-13

- Q22: Basic server validation, one submission per server-issued round,
  rate limits and owner removal. This is proportionate abuse prevention, not
  proof of human play. User also requests rate limiting and appropriate
  security measures generally across public endpoints.
- Q23: Benchmarks use the last 30 days; delete older round summaries. Keep
  the top 100 separately until displaced or scoring rules change.
- Q24: Each comparison chart requires at least 100 eligible rounds. Display
  five shaded quintiles and the player's position using observed distributions.
  Describe the population as submitted rounds, not unique players.

Still open: category metric/denominator, complete-round eligibility and repeated
player entries. Security implementation details belong in the later spec;
the Free-plan hard cap and preservation of solo play remain in force.

## Resolution comment — 2026-12-13

User accepted Q19–Q26, including these final clarifications:
- Q25: Clean completions per active minute measures category performance,
  including time spent recovering from mistakes, without streak multipliers.
  Also provide finer splits using existing formula/action classifications
  (for example lookups and navigation), alongside formula/shortcut splits
  and overall score. Each chart independently needs 100 eligible rounds;
  a category not encountered in a round has no measurement, not a zero score.
  Exact taxonomy mapping and time attribution are specification details.
- Q26: Completed current-rules rounds with a server-issued token qualify.
  Interrupted/offline rounds remain local, not globally submitted. Ordinary
  pause/resume is preserved; interruption here means an unfinished round.
  Repeated qualifying rounds may occupy multiple places; initials do not
  identify a unique person. Battle eligibility is a separate decision.

The accepted answers above are the policy resolution. Store bounded summary
metrics, not raw keystroke logs or server-owned personal history. Technical
validation, defensive request bounds, moderation tools, tie handling and
quota-safe storage/aggregation must be made concrete in the specification.
No implementation, provisioning or publication of the app occurred.
