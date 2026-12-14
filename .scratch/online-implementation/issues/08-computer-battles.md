# 08: Playable computer battles

Status: ready-for-human
Assignee: /root
Completion: Published sourced43331e via successful Check49408277186
Owner acceptance: Pending
Blocked by: None;01/02 implemented,07 runtime restored
Spec: ../../online-play/spec.md

## Scope
Enable battle entry and locally simulated computer opponent. Reuse current
recognition, prompt deadlines, recovery and success hold. Explicit versioned
shared schedule includes scenario/fixture, extends in bounded deterministic
chunks; independent progress, no overall timer. One varied timing/error
profile, no difficulty menu or network requests/results submissions.
Central combat rules:1000health,15/25/40ordinary damage,+5clean,+40each five
clean,+20flawless ring when scheduled,cap105. Miss/timeout resets clean group;
incoming damage does not interrupt input. First knockout is final.
Preserve approved top arena, solo workbench proportions and six-row tracker
with inline relative rival gaps. Keyboard character selection/countdown,
results/replay; temporary completed-battle counters only.

## Boundaries
Friend link is visibly unavailable until10–12. Ticket09 supplies tailored
travelling extensions/contact callouts;08 uses existing character reactions.
Formats/series/rematch connection coordination belong to11;08 is a single
local battle. Battle prompts do not schedule themed rings yet; ordinary
sampling still balances shortcuts/formulas. No solo history/leaderboard writes.

## Checks
Cheap battle/event/clock/menu tests, existing tests/type/build/asset checks.
Owner checks fullscreen visual layout and keyboard feel; no agent browser QA.

## Delivery
Core6edbb20; presentation review fixes e414af7. Fullcheck215tests/24files,
assets/tools/typecheck/root+prefix builds passed. After review fixes,22focused
battle/session tests and typecheck passed. Spec review found hidden reaction
backlog and premature results; both fixed and re-reviewed. Standards had no
hard findings; optional clock/lifecycle extraction deferred because input
ownership differs by mode. No agent browser checks.
Owner: Multiplayer > Computer opponent > choose player. Play to knockout;
confirm layout/keyboard feel, five-clean moves and KO-before-results/replay.
No Cloudflare configuration required. Friend link stays visibly unavailable.

Publication verified: Check49408277186 check/deploy/publish succeeded.
Post-deployment leaderboard and benchmarks HTTP200. Owner play-through
remains pending; checkpoint request is not acceptance or ticket09 authorization.
