# Validate the candidate shortcuts on Windows browsers

Type: task
Status: resolved
Blocked by: 01, 02

## Question

Before committing to the launch catalogue, validate exact candidate chords and ribbon sequences on real Windows desktop Chrome and Edge. Use the research report's bounded test matrix and a disposable input logger. Record delivered keydown/keyup, cancellation, browser/OS side effects, bare Alt release, sequence variants, focus loss, repeated keys and modifier carry-over. Compare ordinary tabs with JavaScript fullscreen and optional Keyboard Lock without assuming lock solves conflicts. The current Cloud environment is Linux; synthetic events or Linux checks do not establish Windows support. A human with Windows may be needed for this task.

## Completion evidence

A per-shortcut pass/fail matrix with Windows/browser/layout/version details, no accidental navigation or dialogs for supported inputs, and explicit failures requiring product decisions. This is a feasibility experiment, not production game implementation. Recommend US-English as a test baseline but obtain user agreement before making it a release restriction.

## Prepared Windows handoff

[Input checker](../prototype/input-check.html) provides a bounded first pass over 12 exact shortcuts, logs delivered down/up/modifier events, records human-observed side effects, stops capture on blur/Escape, and exports local JSON. Test in a disposable Windows Chrome/Edge tab; ordinary-tab baseline first. Optional fullscreen is available, but Keyboard Lock and the broader matrix remain follow-up work. Checker verified only as a tool on Linux, not evidence of Windows shortcut support. Awaiting access to a Windows keyboard/browser; do not resolve this task from Linux results.

## First Windows Edge evidence received

[First-pass analysis](../research/windows-edge-first-pass.md) preserves the uploaded raw JSON and reviews all 12 results. All were human-marked clean, with complete expected keydown/up sequences, including both Alt ribbon paths in a normal tab. Single-setup first pass only; broader task remains claimed pending repeated trials, missing setup details, remaining launch candidates and browser-scope decisions. Do not treat this as Chrome certification.

## Answer

Initial development feasibility gate passed on the user's Windows Edge setup: all 12 first-pass trials were human-marked clean and event logs include expected keys/releases, including both sequential Alt paths without fullscreen. User explicitly accepted Windows Edge as the initial development baseline, with Chrome validation before release. This resolves the planning gate sufficiently to select content, not the full compatibility promise. Remaining repeat trials, complete chosen catalogue coverage, game-handler integration, layout details and Chrome checks are retained in [Validate the complete release shortcut matrix](09-release-input-validation.md). Raw data and limitations remain in the [first-pass report](../research/windows-edge-first-pass.md).
