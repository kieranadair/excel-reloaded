# Choose a launch and operating model

Labels: wayfinder:grilling
Parent: [Public launch, anonymous results and battle mode](../map.md)
State: Closed
Status: ready-for-human
Assignee: /root
Blocked by: [Verify service cutoffs against the hard budget ceiling](06-hard-budget-cutoffs.md)
Completion: recorded 2026-12-12

## Question

Which launch audience, ownership, cost guardrails, managed deployment workflow and learning objectives should the deployment specification target?

## Discussion so far

Public from day one; potential niche traffic spike. Budget is a hard ceiling
(A$20–25/month). Shut services/game down rather than accrue surprise
charges. Prioritize solo without shared storage, ranking, then multiplayer.
Railway familiarity receives no weight: it was a suggested Streamlit setup.
Cloudflare Free selected for this build. Teaching/learning remains part of the destination.

## Provider/address decision — Q16–Q17 recorded

Q16 recommendation: select Cloudflare Free for public static hosting, retaining
Free D1 and SQLite Durable Objects as candidates for later features rather than
committing their inclusion. No paid subscriptions, auto-upgrades or add-ons;
quota exhaustion causes unavailability, not an upgrade. Verify account enrollment
and plan in the later setup task. No provider provisioned during wayfinding.

Q17 recommendation: launch on the included provider URL initially, adding a
custom domain later as an explicit separately budgeted fixed annual purchase.
User selected Cloudflare for this build after the source-backed comparison.
User will register a custom domain such as excelreloaded.com; no exact domain,
availability, registrar or purchase is confirmed. Included provider URL can
serve as setup/fallback, not the chosen long-term public identity. No provider
services or domain were provisioned by the agent. D1 and Durable Objects remain
candidates; ranking/multiplayer scope is not yet accepted for implementation.

## Publishing decision — Q18 accepted

Recommendation: GitHub main is the public release branch. Passing automated
checks/build precede automatic publication; experiments use separate branches.
This is a workflow recommendation, not an already configured deployment.
Owner learning checkpoint: follow commit -> checks -> build -> deploy and
restore a previous accepted release. Database/room learning comes only when
those services are included. User Q18: "Yes". Workflow accepted for the future
setup; not configured during this planning session.

## Resolution comment — 2026-12-12

Cloudflare Free selected for this build following primary-source research.
Keep the current portable static solo game; Free D1 and SQLite Durable Objects
remain candidates for the optional results and battle specifications. User will
register a custom domain (excelreloaded.com is an example, not verified/purchased).
Account/domain ownership stays with user. Firm A$20–25 monthly ceiling: no paid
usage plan, add-on or automatic upgrade; accept unavailability over excess bills.
Verify actual enrollment/plan before enabling services. Provider Free quotas and
published non-billable behaviour are evidence, not audited account configuration.

Approved main changes publish automatically only after passing checks/build;
experiments use branches. Setup must enforce that order rather than running an
independent deployment concurrently with checks. Owner walkthrough teaches code
change -> checks -> build -> deployment -> restore previous accepted release.
Document the concrete rollback path when configuring the provider. Database/room
learning comes with those features, not with initial static hosting.

Human acceptance: Q16 Cloudflare selected after comparison; Q17 user chooses a
custom domain; Q18 "Yes" to checked automatic main publication. No service,
account, domain purchase, DNS update, workflow or application change performed.
Durable accepted hosting constraints: docs/adr/0009-free-public-hosting.txt.
