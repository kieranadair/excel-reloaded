# Public launch, anonymous results and battle mode

Labels: wayfinder:map
State: Open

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
- Consider anonymous end-of-round relative placement and category breakdowns.
  A bell curve is inspiration, not evidence scores are normally distributed.
- Personal best/history should stay in the player's browser and may be lost
  when browser storage is cleared. No cross-device identity requirement.
- Two-player battle, not just a parallel score contest. Both players receive
  the same ordered challenges but advance independently without waiting; make
  shared content visible without streaming opponent keystrokes. Health depletion
  is a starting idea; damage, win conditions and network model remain open.
- Managed, understandable operations; user has limited Railway/database
  experience. Firm current hobby ceiling $20–25/month, excluding donations;
  currency remains unconfirmed. Potential future revenue is not budgeted.
  Explicitly compare Supabase. Growth must not assume a larger current budget.
- Include practical teaching of at least one unfamiliar technical component,
  with a small number of suitable readings/videos and explained owner decisions.
- Preserve current accepted solo game. Cheap automated checks; user browser QA.

## Decisions so far

- [Managed services within the learning and cost budget](issues/01-managed-services.md):
  primary-source comparison supports static-first Cloudflare and a Supabase
  alternative; Railway pricing remains unverified. Both research branches backed up.
- [A convincing and manageable two-player battle](issues/02-battle-models.md):
  shared explicit challenge schedule and lightweight authority are viable;
  cosmetic versus damage randomness are separate decisions.

Research resolved factual investigation only; no provider or battle rules chosen.

## Not yet specified

Launch audience/scale, service ownership and provider choice, domain and deployment
workflow; guest identity, minimal data and retention, moderation and score trust;
benchmark comparison population and honest presentation; battle pacing, attacks,
fairness/randomness, shared challenges, invitations/lobby, timing and disconnects;
operating costs, abuse limits, learning checkpoints, phasing and final spec scope.
As sharper questions become tickets, remove their corresponding fog here.

## Out of scope

Implementation during this planning effort; player login/account systems and
server-owned personal progress unless the user explicitly redraws this scope.
