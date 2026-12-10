# Choose the sheet simulation and game boundaries

Type: grilling
Status: resolved
Blocked by: 02, 03, 04

## Question

Which simulation approach, command-to-sheet effects, deterministic reset model, input rules and state boundaries support the selected catalogue and visual direction? Decide minimum local persistence, testing seams and future score/competition interfaces without adding accounts, database or multiplayer infrastructure.

## Required formula input model

Six approved functions: AVERAGE, MIN, MAX, SUMIF, COUNTIF, XLOOKUP. Combine formula text entry with keyboard cell/range selection and optional F4 anchoring. Resolve reference-selection versus formula-edit modes, modifier-aware navigation/range expansion, reference insertion, punctuation committing arguments, F4 cycling and Enter completion. Reference selection must update formula tokens and coloured sheet highlights together. Do not reduce approved formula challenges to manually typing addresses. Validate the bounded interaction against Windows Excel semantics before teaching it; a scripted simulation is sufficient, a full workbook engine is not implied.

## Catalogue extensibility requirement

User requires easy addition of formulas. Design a catalogue of entries with configurable prompt kinds, staged formula/reference actions, fixtures/results, expected input, deadlines/base points and animation milestones. Reuse the recogniser and sheet transitions rather than hardcoding branches for each function in the round loop. New functions that use existing steps should be addable as content; genuinely new Excel interactions may require reusable new step types. Keep equal entry weighting independent of the number of fixtures.

## Formula playtest revision — focus, anchoring and visible results

User requests formula characters in the same input area as shortcuts, highlighted individually, retaining the growing formula above the sheet. Do not require F4 for every formula: ordinary AVERAGE/MIN/MAX ranges remain relative. Reserve anchoring for challenges where fixed references serve a purpose (e.g. copied formulas, fixed lookup/assumption references).

User requests time to see success and flair on the changed sheet cells. Prototype now retains completed sheet state for 1.1 seconds, with delayed cell glow/sparkles; no input penalties or next-prompt timeout during this display. Round clock continues, next prompt gets its full own deadline afterward. This supersedes immediate transition for this playtest; duration/clock cost remain tunable.

Verified in Chromium: individual typed characters marked complete, =AVERAGE(B2:B5) constructed through keyboard selection, no F4 in its prompt, Enter reaches success hold with affected result cell highlighted, pause preserves success state, and next prompt starts after the hold. No JavaScript errors.

## Current decision round

Resumed after positive prototype feedback. Discuss bounded staged sheet scenarios, displayed input-path acceptance versus general Excel alternatives, and minimum local persistence. Existing confirmed controls/layout/formula scope remain unchanged. Pending user answers; no new decisions assumed.

## Confirmed boundaries — user answers

- Prepared, independent sheet scenarios are accepted; user says prototype looks great. Each prompt starts from its own fixture and visibly responds to required actions.
- User asks for an engine that supports layering new shortcuts later. Recommended design: reusable input/round/scenario engine, with catalogue-defined actions, sheet fixtures, formula tokens/references, results, time/score metadata and presentation milestones. Existing action types should allow new content without modifying round logic; novel Excel interactions get reusable action types. This recommendation is a bounded gameplay engine, not a general workbook editor/evaluator.
- Ordered prompts accept the displayed path. Crucial quality requirement: research and verify the best practical Windows Excel workflow for each task, not merely any working path. Record target Excel version/context, source/evidence and reasons for path choice; where choices depend on context, choose and show that context. Validate Excel fidelity separately from browser event delivery. Do not claim a universally fastest path without evidence.
- No saved personal bests or round history in this release. Defer durable results until the multiplayer architecture effort. Current-round score and end-of-round summary remain in memory; reload discards them. Browser storage may retain sound/effects preferences only. No accounts/database/network competition infrastructure.

## Earlier verification proposal — superseded by clarification below

Exercise complete scenarios through the public gameplay engine: input plus controlled time produces observable progress, formula/reference highlights, sheet changes, score and phase. Cover correct paths, mistakes/recovery, modifier order, pause and deadline edges; verify each new catalogue scenario can complete. Add a small set of real-browser flows for keyboard wiring/rendering and preference storage. Actual Windows Excel comparison plus Edge/Chrome input trials remain a separate release gate. Animation timing is not the authority for scoring. This is a proposed testing approach, not user approval yet.

## Answer

User clarified that the sheet is a scripted visual illusion for clarity and excitement. It does not functionally execute Excel actions or evaluate formulas. Correctness is determined by accepted keyboard input alone, never by calculating or inspecting a workbook result. Selection highlights, growing formula text, preset cell values/format changes and success flairs are authored visual cues linked to input milestones. They should convincingly illustrate the verified workflow without implementing spreadsheet semantics.

Build a reusable keyboard-recognition/round engine with content-defined input steps and associated visual cues. New shortcuts/formulas using existing step types should be content additions; genuinely new input patterns can extend reusable recognition steps. No general spreadsheet execution, formula evaluator, workbook dependency model or calculated-result testing is required.

Verification centres on pressing the displayed keys correctly and confirming recognition/progression, including actual Windows browser playtests. Verify the best practical Excel workflow when authoring the content. Review sheet visuals for clarity and plausibility, not computational correctness. The previous proposal for automated sheet-result verification is not accepted. Any later automated checks should target keyboard recognition and round rules rather than recreate Excel or prove calculation fidelity.

Independent prepared scenarios, displayed ordered input paths and conditional F4 use remain as agreed. No persistent personal bests or result history; current round/results remain in memory. Browser storage may retain sound/effects preferences. Future multiplayer architecture owns durable scores; add no backend now.
