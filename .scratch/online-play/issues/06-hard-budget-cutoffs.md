# Verify service cutoffs against the hard budget ceiling

Labels: wayfinder:research
Parent: [Public launch, anonymous results and battle mode](../map.md)
State: Closed
Status: ready-for-human
Assignee: /root/online_stack_research
Blocked by: None
Completion: recorded 2026-12-12

## Question

Which current provider configurations actually stop service instead of accruing
usage charges, for the static game, optional rankings and optional battle rooms?
Verify free-plan eligibility, explicit exhaustion behaviour, any required paid
activation, and whether paid spend controls can overshoot. Examine Cloudflare
Free Worker/D1/SQLite Durable Objects and Supabase Free using primary sources.
No reliance on alerts, delayed caps, future donations or revenue. No provider
provisioning. Update the existing online-stack research artifact, keep its
initial findings distinguishable from this stricter follow-up.

## Resolution comment — 2026-12-12

Free-only configurations meet the published non-billable model better than paid
usage caps. Cloudflare Free static assets fit existing audio; Worker/D1 quota
errors stop dynamic operations. Free SQLite Durable Objects is a documented
limited room-authority candidate. Supabase explicitly says Free is not charged;
restrictions may follow grace/fair use rather than instant cutoff. No complete
Supabase authoritative battle path verified. No-card signup/account settings and
any flat/prepaid alternative unverified. User now confirms A$20–25 and no battle
timer; initial short-room recommendation requires revisiting for room lifecycle.

Artifact: research/online-stack branch, commit
0bb9e48ae93231775246cab18af01f6bbd00fd86, research/online-stack.txt.
Earlier comparison remains at f1d25ab; revised free-only recommendation supersedes
paid/familiarity preference. No provider provisioned or selected.
