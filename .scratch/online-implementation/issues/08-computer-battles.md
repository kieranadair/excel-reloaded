# 08: Playable computer battles

Status: ready-for-agent
Assignee: /root
Completion: In progress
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
