# Public launch, anonymous results and battle mode

Labels: wayfinder:map
State: Closed

## Destination

Reach a specification for public deployment, optionally extending to global
leaderboards/results benchmarking and two-player battle mode where exploration
shows a manageable path. Inclusion of all three is not predetermined.

## Notes

Planning only; no app changes or service provisioning. Work breadth-first,
resolve at most one human decision ticket per session, and checkpoint between
sessions. Consult wayfinder, grilling and domain-modeling skills; research for
outside facts. Local child files identify Parent, Assignee and Blocked by;
Completion: recorded clears a dependency. Only wayfinder labels are used.

User constraints recorded 2026-12-12:
- Public from day one, possibly spreading semi-virally in a niche; do not
  assume access restricted to friends. Avoid accounts/login and unnecessary data.
- Consider three initials plus location only for qualifying leaderboard entries,
  with offensive-name prevention. Exact policy is not settled.
- Consider anonymous end-of-round placement/category breakdowns. Multiple
  leaderboards are acceptable; prioritise fun useful feedback over scientific
  precision. A bell curve is inspiration, not evidence of normal distribution.
- Personal best/history should stay in the player's browser and may be lost
  when browser storage is cleared. No cross-device identity requirement.
- Two-player battle, not just a parallel score contest. Both players receive
  the same ordered challenges but advance independently without waiting; make
  shared content visible without streaming opponent keystrokes. Health depletion
  is a starting idea. Performance determines damage; cosmetic randomness
  supplies spectacle. Battle ends at opponent health zero with NO match timer.
  Battle entry is explicitly computer opponent or friend invitation link.
  No public lobby, matchmaking, automatic computer fill or takeover. Friend
  departure lets the current battle play out before a funny quit/winner notice.
  Battle counters are session-only wins/losses, human/computer split, not solo points
  eligibility; see Compare scores across solo durations and battles.
  Other solo durations are deferred; first launch retains 90-second solo.
  Exact damage, bots, entry flow and network model remain open.
- Managed, understandable operations; user has limited Railway/database
  experience (Railway receives no preference; previous setup followed instructions).
  Firm current hobby ceiling A$20–25/month, excluding donations.
  This is a HARD limit: prefer shutdown over
  surprise bills; alerts/delayed paid usage caps alone are insufficient.
  Priority: enjoyable solo without shared storage, then ranking, then multiplayer.
  Potential future revenue is not budgeted.
  Explicitly compare Supabase. Growth must not assume a larger current budget.
- Include practical teaching of at least one unfamiliar technical component,
  with a small number of suitable readings/videos and explained owner decisions.
- Preserve current accepted solo game. Cheap automated checks; user browser QA.

## Decisions so far

- [Managed services within the learning and cost budget](issues/01-managed-services.md):
  primary-source service comparison recorded; paid Cloudflare recommendation
  is NOT sufficient for the newly explicit hard ceiling; see the follow-up below.
  Railway pricing remains unverified. Both initial research branches backed up.
- [A convincing and manageable two-player battle](issues/02-battle-models.md):
  shared explicit challenge schedule and lightweight authority are viable;
  cosmetic versus damage randomness are separate decisions.

- [Verify service cutoffs against the hard budget ceiling](issues/06-hard-budget-cutoffs.md):
  Cloudflare Free provides a quota-limited hosting/results/room candidate;
  Supabase Free is non-billable but an authoritative battle path is unverified.

- [Choose a launch and operating model](issues/03-launch-and-operations.md):
  Cloudflare Free, owner-registered custom domain and checked automatic main
  publishing selected; ADR0009 records the constraints.

- [Choose anonymous results and benchmarking](issues/05-anonymous-results.md):
  top 100, local history, 30-day observed quintile benchmarks and finer category
  splits accepted; basic validation and rate limiting, no player accounts.

- [Choose the battle experience](issues/04-battle-experience.md):
  independent shared challenges, deterministic capped attacks and server KO;
  no pause globally planned, visual layout/animation choice moves to prototype.

- [Choose the battle presentation](issues/10-battle-presentation.md):
  arena A/shared checklist and move-specific projectile extensions approved;
  ADR0013 captures the result, prototype branch retained without merge.

All decision children are complete. Consolidated [specification](spec.md)
published ready-for-agent; owner review pending, then implementation tickets. Research and prototype
branches remain backed up and are never merged.

Additional next-round solo direction: repeating five-clean fixed bonuses, no
multiplier/tiered rewards; ADR0012. Bonus amount and results treatment are settled in the decision below.

Cloudflare Free selected for this build after source-backed comparison. User
will register a custom domain (example excelreloaded.com; not yet purchased or
verified). No services provisioned. Launch/operations is resolved; other design tickets
remain open. Domain and provider setup are future implementation work.

- [Compare scores across solo durations and battles](issues/07-mode-score-comparability.md):
  solo-only shared comparisons; session battle counters and default best-of-three
  series; friend departure ends the series by forfeit after the current battle.

- [Choose friend invitations and computer opponents](issues/08-invitations-lobby-bots.md):
  ready-up friend links, local standard CPU, 10-second reconnect grace,
  30-minute unused links and replay on the same connection; service failure
  records no failed-battle result.

- [Choose the solo five-clean bonus amount and accounting](issues/11-solo-five-clean-bonus.md):
  fixed 50,000 each five clean; independent ring bonuses, large named
  accomplishments and longest streak, separate scoring-rules version.

- [Choose the first specification scope](issues/09-first-spec-scope.md):
  all three goals in playable stages; standalone configuration guides and one
  optional authoritative conceptual video. See docs/ONLINE_DELIVERY.txt.

## Not yet specified

No blocking product decisions remain. Technical specification defines protocol,
validation, limits and concrete delivery tasks within the accepted choices.
Later launch/support lessons belong to subsequent work.

## Out of scope

Implementation during this planning effort; player login/account systems and
server-owned personal progress unless the user explicitly redraws this scope.

Current records discussion: solo-only rankings/benchmarks; session battle
win/loss counters. Single/best-of-three/best-of-five, default best-of-three; temporary
series score between health bars. See Compare scores across solo durations
and battles for accepted detail and the resolved departure/series rule.
