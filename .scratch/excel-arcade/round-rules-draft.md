# Round rules — approved starting balance

## Confirmed rules

- Solo 90-second score attack. One active prompt at a time; input hints always visible. Music does not determine input timing.
- Per-prompt deadline allows longer formula workflows. Deadlines for a given scenario do not shrink as the round progresses.
- Harder/longer prompts have greater base points, with speed bonuses and large rising totals. Bigger achievements trigger bigger animations and original arcade callouts.
- Wrong input is rejected, giant X flashes, combo breaks, correct progress remains, input stays live. Ordered prompts resume at the next unfinished step; chord constituent order is irrelevant. Repeats must not score as fresh input.
- Timeout breaks combo and immediately advances. No skip control.
- Equal catalogue-entry weight; select examples afterward; avoid immediate repeats. Easy addition of future formulas is required.
- Focus loss pauses both timers, clears physically-held-key state, preserves logical completed progress. Explicit resume countdown before either timer restarts.

## Confirmed live scoring and round-end rule

Points accumulate and display during play as completed prompts earn awards. At zero round time, stop accepting completion input; the unfinished prompt contributes no points. Previously earned points remain on the final score screen. There is no delayed end-only scoring or partial-prompt award.

## Approved starting defaults (configurable for playtesting)

### Sampling and progression

Use a fresh seeded shuffled bag of catalogue entry IDs for each round. Every entry gets one slot, regardless of fixture count; reshuffle on exhaustion and avoid a repeat across bag boundaries. The seed stays in memory with current-round results for debugging/replay, without making the next round repeat the same order.

Difficulty advances through easier, intermediate and harder scenario variants as active round time passes (initial bands 0–30, 30–60, 60–90 seconds). Do not shorten the same variant's timer. Where an entry has no harder variant, retain its available variant. Complexity comes from more reference-selection/F4 steps and more involved but bounded actions, not hidden input hints.

Occasionally reorder two or three compatible entries from the remaining bag into a clearly marked themed run; do not insert duplicate prompts or alter per-entry bag membership. Examples: three different formatting actions under Home ribbon, or AVERAGE/MIN/MAX followed later by COUNTIF/SUMIF patterns when eligible. Choose from the approved and validated catalogue only. No forced themed run where the remaining pool has no suitable distinct entries.

A clean run earns an extra bonus and callout; a mistake or timeout forfeits only that run bonus, preserving points already earned. The run does not add time or freeze input for animations. Ordinary completion streaks still apply.

### Starting scoring constants

Base points per prompt tier: quick 10,000; multi-step 25,000; formula 60,000 (individual overrides allowed for genuinely harder examples). Completion points = rounded base × (1 + remaining prompt-time fraction) × combo multiplier. Clamp speed fraction to 0…1. Use active time only, excluding pause/countdown.

Multiplier: 1× initially, 2× after five consecutive clean completions, 3× after ten, 4× after twenty (cap). The completion reaching a threshold uses the new multiplier. A mistaken prompt can still earn completion points at the reset multiplier, but is not a clean completion; a new clean streak begins on the next prompt. A clean themed run adds the sum of its prompts' base values as an unmultiplied bonus. Constants are for early playtesting, not final balancing.

Initial prompt deadlines are content-level values: 5 seconds for quick chords, 10 seconds for longer ribbon paths, 30 seconds for short formula workflows; longer formulas can specify a larger allowance. These values remain configurable and must be playtested with actual reference selection.

### Round end and results

At zero, end the round immediately. Only completed prompts earn points; no partial or unfinished-run bonus. A completion is valid only before the round deadline, using the event timestamp, independent of animation length. Results show total score, completed prompts, errors/timeouts, best streak, clean themed runs and replay. No online rankings/accounts in this release.

### Interruption

Resume with a three-second countdown and no timer consumption. Continue preserved logical progress, but require fresh key events; no phantom held modifiers or automatic completion. Manual pause can use the same flow. Sound and reduced-effects settings remain available without changing scoring.

## Formula playtest revision — focus, anchoring and visible results

User requests formula characters in the same input area as shortcuts, highlighted individually, retaining the growing formula above the sheet. Do not require F4 for every formula: ordinary AVERAGE/MIN/MAX ranges remain relative. Reserve anchoring for challenges where fixed references serve a purpose (e.g. copied formulas, fixed lookup/assumption references).

User requests time to see success and flair on the changed sheet cells. Prototype now retains completed sheet state for 1.1 seconds, with delayed cell glow/sparkles; no input penalties or next-prompt timeout during this display. Round clock continues, next prompt gets its full own deadline afterward. This supersedes immediate transition for this playtest; duration/clock cost remain tunable.

Verified in Chromium: individual typed characters marked complete, =AVERAGE(B2:B5) constructed through keyboard selection, no F4 in its prompt, Enter reaches success hold with affected result cell highlighted, pause preserves success state, and next prompt starts after the hold. No JavaScript errors.

## Final confirmation

User approved all three final balance questions: scoring/timer defaults, themed runs and 1.1-second success hold with round clock running. Themed-run scheduling starts at 25% chance when eligible, with at least five ordinary prompts between runs. Full and reduced FX share the same success hold. No durable score/history storage. The resolved scoring ticket holds the authoritative answer.
