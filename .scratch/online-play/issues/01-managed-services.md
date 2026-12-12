# Managed services within the learning and cost budget

Labels: wayfinder:research
Parent: [Public launch, anonymous results and battle mode](../map.md)
State: Closed
Status: ready-for-human
Assignee: /root/online_stack_research
Blocked by: None
Completion: recorded 2026-12-12

## Question

Which small managed stack can host the existing static game and optionally support anonymous scores/benchmarks and live two-player rooms within the stated monthly budget? Compare a short list using current official pricing/docs, free-tier limits, spending controls, operator burden, region/latency, deployment/GitHub flow and score-validation needs. Distinguish hosting alone from optional backend. Explain empirical percentiles versus an assumed bell curve, minimal data options, initial empty populations, browser-local history limitations, and recommend a small learning path. No provider selection or provisioning.

## Resolution comment — 2026-12-12

Official Cloudflare and Supabase docs compared. Static-first Cloudflare Worker/D1 with optional Durable Objects is the recommendation, not a decision. Supabase Free is a plausible experiment, Pro USD25 uses the budget before extras. Railway live pricing not retrieved. Current billing limits are not exact invoice guarantees. Percentiles need comparable submitted rounds, not an assumed normal distribution.

Research artifact: branch `research/online-stack`, commit `f1d25ab18ea19512e03b1020bc86a66d1faf6f2f`, path `research/online-stack.txt`.
Pushed to origin after retry; no PR or merge. Local worktree /tmp/excel-online-stack.
No app code, provisioning or browser checks. Human choices remain open.
