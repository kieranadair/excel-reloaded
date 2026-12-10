# Set scoring and round rules

Type: grilling
Status: resolved
Blocked by: 03

## Question

What exact scoring, combo, wrong-key, timeout, partial-sequence, command-deadline and difficulty rules make a provisional 90-second score attack fair and replayable? Decide prompt selection, repeat policy, interruption/pause behaviour and round results. Keep hints always visible and music independent of timing.

## Confirmed scoring and feedback direction

- Longer/harder challenges earn more points, with speed bonuses. Large, rapidly climbing score totals and hyper arcade presentation matter more than the exact numeric scale.
- Escalating animations and milestone text/announcer-style catchlines reward special achievements and streaks. Halo-style escalating praise is a tonal reference, not a request to copy assets or exact lines.
- Mistake feedback: giant flashing X; mistake breaks the combo/streak. Preserve correctly completed input before the mistake.
- Differentiate ordered inputs (ribbon paths, formula construction) from simultaneous chords whose constituent press order is not prescribed. Recovery dynamics may differ.
- Prompt-type frequency follows representation in the chosen catalogue. This supersedes the proposed fixed four-shortcuts-per-formula ratio. The sampling unit (family versus expanded variants) still needs an explicit implementation rule to avoid accidental weighting from duplicate fixtures.
- Preserve accepted layout requirement: avatar celebration effects stay separate from key instructions; giant X presentation needs to allow continued input. Exact duration, motion settings and score constants remain tuning/design work.

## Next unresolved rules

Prompt deadlines versus round-only timer; skipping; speed-pressure progression; mistake rejection/recovery for ordered versus chord input; catalogue sampling unit and repeats; focus/pause behaviour; round-end partial credit and results. Numeric scoring constants can be provisional and playtested, but must be specified before implementation.

## Confirmed deadlines, recovery and sampling

- Each prompt has its own deadline within the 90-second round. Longer formula challenges receive longer allowances. Expiry breaks combo and advances to a fresh prompt.
- Reject wrong input with a brief giant-X flash; input stays live. Ordered prompts preserve progress to the last correct step. Chords require the correct simultaneous combination without imposing constituent press order. A mistake breaks combo.
- Equal sampling weight per catalogue entry; choose sheet examples after choosing the entry. Avoid immediate repeats. Extra fixtures do not increase an entry's frequency. This supersedes fixed category ratios.
- User explicitly requires easy addition of formulas. Keep prompt content, expected actions, sheet fixtures, scoring/time parameters and effect milestones separate from core round logic; architecture decision follows in its own ticket.
- `Chord`, `Ordered prompt` and `Prompt` are now defined in root GLOSSARY.md.

Remaining: progression within a round, pause/focus behaviour, skip, round-end partial credit/results, and provisional numeric scoring/milestone constants.

## Confirmed progression and interruptions

- Do not tighten deadlines as the round progresses. Increase challenge complexity instead, including occasional runs of related formula or ribbon actions with a special flawless-run bonus/flair.
- Randomise challenge order so repeated rounds are not the same script. Preserve catalogue-based frequency; exact handling of themed grouping is proposed below.
- On focus loss, pause both timers and preserve completed progress; resume explicitly with a countdown.
- No skip button: required inputs are visible. Prompt expiry remains the route to move past an uncompleted challenge.
- COUNTIF/MINIF was given as an example of related challenges, not blanket approval of a new function. Keep six approved functions unless content scope is explicitly changed; MINIFS is a potential future candidate, not an implemented MINIF function.

## Proposed concrete defaults awaiting confirmation

See [round rules draft](../round-rules-draft.md). These are tunable starting constants; no claim of playtested balance. The draft proposes increasing scenario complexity without shrinking timers, shuffled equal-entry sampling, occasional two/three-prompt themed runs without extra catalogue duplication, completion-only scoring, large point values and resumable focus interruption. User has not yet accepted the proposed numeric constants or exact run policy.

## Confirmed live score and round end

User clarified: points accumulate/display throughout play. When round time hits zero during a prompt, that unfinished prompt earns no points. Previously awarded points remain in the final total. This clarification approves the round-end/no-partial-credit rule; it does not by itself confirm the proposed numeric defaults or precise themed-run length.

## Final balance proposal — awaiting user response

Resume this claimed decision after sheet/game boundaries resolved. Propose retaining prototype defaults as configurable starting balance: 10,000/25,000/60,000 base points, speed factor 1 + remaining-time fraction, clean-streak multipliers 2x/3x/4x at 5/10/20; prompt allowances 5/10/30 seconds (30 supersedes earlier draft 25 for short formulas; longer tasks may override). Mistaken completion earns at reset multiplier and does not start a clean streak. Difficulty bands at 30/60 seconds increase scenario complexity, not reduce deadlines.

Propose 2–3 prompt themed runs drawn by reordering unused compatible catalogue entries, preserving equal bag membership. Starting scheduling: 25% chance at an eligible prompt boundary, at least five ordinary prompts between runs, no run if suitable entries unavailable. Flawless run bonus is sum of its base values, unmultiplied; wrong input/timeout forfeits bonus only. Ordinary completion points stay earned. An unfinished run at round end gets no run bonus.

Propose retaining 1.1-second success display with round clock running; input ignored during display, next prompt timer begins afterward. Settings/reduced effects do not change this duration or scoring. At round zero, preserve earned points and enter results, without adding unfinished-prompt/run credit. This proposal is pending, not approved.

## Answer

User answered “Yes to all” to the final three balance questions. Adopt as configurable starting balance:

- Base points: quick chord 10,000; ribbon/multi-step 25,000; formula 60,000. Initial prompt allowances 5/10/30 seconds respectively, with content overrides for longer challenges. The approved 30-second formula default supersedes the earlier 25-second proposal.
- Award rounded base × (1 + clamped remaining-time fraction) × clean-streak multiplier on completion. Multipliers 2x at 5, 3x at 10, 4x at 20; threshold completion uses new multiplier. Mistakes reset streak; recovered completion earns points at reset multiplier and does not count as clean. Already-earned points remain.
- Increase scenario complexity across the round without shortening the same scenario's deadline. Preserve existing random equal-entry sampling, no immediate repeats and always-visible hints.
- Themed runs contain 2–3 compatible, distinct catalogue entries reordered from the unused bag, without extra duplicates/weight. At eligible boundaries, start with 25% chance and at least five ordinary prompts between runs. Do not force a run without suitable entries. A flawless run adds its combined base points as an unmultiplied bonus and bigger flair. Wrong input/timeout forfeits the run bonus, not points already earned. An unfinished run earns no run bonus at round end.
- Retain 1.1-second success display, with round clock continuing and input ignored. Next prompt gets its full own allowance afterward. Reduced/full FX share the same hold duration. At round zero finish immediately, retaining awarded points and awarding no unfinished-prompt credit.

These are approved starting rules, not a claim of final playtested balance. Other confirmed rules in this ticket remain unchanged. Sheet effects are scripted visuals, per Choose the sheet simulation and game boundaries. No production/prototype code changes are implied by this planning resolution.
