# 13: Build formulas through keyboard input

**What to build:** A player types the visible AVERAGE expression and selects a reference/range by keyboard, with each action illustrated in the shared hint area and sheet.

**Blocked by:** 11: Play a complete round with chords.

**Status:** ready-for-human

Spec: [Excel arcade — solo first release](../spec.md).

- [x] Define reusable character-entry, navigation/range-selection, punctuation and Enter steps as challenge content, independent of the round loop.
- [x] Highlight formula characters individually in the same input area as shortcuts; accept upper/lower-case function letters. Keep the growing formula above the sheet.
- [x] Implement the researched staged AVERAGE path including Up and Ctrl+Shift+Up reference selection; show reference text and range highlights together. Do not substitute manually typed cell addresses.
- [x] Use a preset result and authored sheet changes on Enter. No evaluator, workbook model or calculated-result tests. Do not require F4 for ordinary AVERAGE ranges.
- [x] Apply 60,000 base points/30-second starting allowance, existing recovery/pause/success-hold behaviour, and no partial credit at round zero.
- [x] Exercise correctly keyed input and recovery through the public gameplay boundary and browser. Confirm a new formula using these steps can be added as content rather than another round-engine branch.

## Implementation — 2026-12-10

Implemented in `e5ba941`, with stacked-layout visibility fix `321edbf`. The authored AVERAGE challenge types =AVERAGE(, selects B5 using Up, expands to B2:B5 with Ctrl+Shift+Up, then closes and confirms with Enter. Character hints share the existing input area; sheet frames show growing formula, selections and the preset B6 result. Ordinary AVERAGE has no F4.

Reusable character/single-key/chord steps are independent of formula names; a test-only MIN fixture confirms reuse without publishing the later six-function catalogue. Formula tier is 60,000/30s with existing recovery, pause/countdown, hold and no-partial-credit rules. Five equally weighted production entries now mix chords, AutoFit and AVERAGE.

Verification: 25 engine tests; typecheck/build; formula, ribbon, complete-round and layout browser checks. Formula-specific sweep covers all three layouts at1440/960/390; desktop keys/sheet fit together. Standards/spec reviews report no remaining actionable findings. Current automation is Linux Chromium, not new Windows Excel/Edge certification. Published to existing public Site version5. See `implementation-13.json` and retained range/success captures.
