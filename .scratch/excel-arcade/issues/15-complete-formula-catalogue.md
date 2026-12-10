# 15: Complete the six-formula catalogue

**What to build:** A player practises AVERAGE, MIN, MAX, SUMIF, COUNTIF and XLOOKUP as short finance-relevant typed workflows combined with keyboard reference selection.

**Blocked by:** 13: Build formulas through keyboard input.

**Status:** ready-for-human

Spec: [Excel arcade — solo first release](../spec.md).

- [x] Add MIN, MAX, SUMIF, COUNTIF and XLOOKUP using reusable input steps alongside AVERAGE. Keep SUM as AutoSum; omit duplicate INDEX/MATCH and other function expansion.
- [x] Author short useful expressions with visible syntax, criteria/argument boundaries and keyboard-selected references. Select the best practical workflow using the existing research rather than arbitrary long typing.
- [x] Illustrate reference movement, range highlights, formula text and preset completion values at accepted input milestones; these are scripted visuals, not workbook execution.
- [x] Use anchoring only where helpful to the scenario. Introduce a reusable step type only when a genuinely new input interaction requires it, not one special round branch per function.
- [x] Keep case-insensitive function letters, wrong-input recovery, appropriate allowances, full input hints and in-memory results consistent with other prompts.
- [x] Play through each authored input pattern and focus checks on new interactions. Validate keys/progression, not calculated Excel results. Retain data-driven extensibility for later formula additions.

## Implementation — 2026-12-10

Implemented in `3a856a6`. `src/game/formula-content.ts` authors all six functions with reusable character/navigation/chord/F4/Enter steps and matching sheet frames. AVERAGE retains its original13-step path; MIN/MAX follow the same range pattern without F4. COUNTIF adds quoted criteria and bounded keyboard range selection. SUMIF selects separate category/amount ranges. XLOOKUP selects the lookup cell and two arrays, fixing arrays with F4 for an explicit copy-down scenario while keeping the lookup cell relative.

AVERAGE/MIN/MAX/COUNTIF retain60,000 points/30s; SUMIF/XLOOKUP use45s. The pool now contains28 shortcuts plus6 functions,34 equally weighted entries. No new engine branch, parser, evaluator or workbook model. Multi-argument paths stage each new reference from the formula cell; targeted native validation of those exact paths remains within ticket19, not claimed by synthetic checks.

Verification:78 tests; typecheck/build; all7 browser scripts pass, including all6functions with literal final-expression checks, real Shift punctuation, reference highlights, F4, wrong-character recovery, pause, Enter-only awards and1440/960/390 visibility. Both independent review axes have no actionable findings. Published to existing public Site version9. See `implementation-15.json`.
