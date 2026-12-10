# 13: Build formulas through keyboard input

**What to build:** A player types the visible AVERAGE expression and selects a reference/range by keyboard, with each action illustrated in the shared hint area and sheet.

**Blocked by:** 11: Play a complete round with chords.

**Status:** ready-for-agent

Spec: [Excel arcade — solo first release](../spec.md).

- [ ] Define reusable character-entry, navigation/range-selection, punctuation and Enter steps as challenge content, independent of the round loop.
- [ ] Highlight formula characters individually in the same input area as shortcuts; accept upper/lower-case function letters. Keep the growing formula above the sheet.
- [ ] Implement the researched staged AVERAGE path including Up and Ctrl+Shift+Up reference selection; show reference text and range highlights together. Do not substitute manually typed cell addresses.
- [ ] Use a preset result and authored sheet changes on Enter. No evaluator, workbook model or calculated-result tests. Do not require F4 for ordinary AVERAGE ranges.
- [ ] Apply 60,000 base points/30-second starting allowance, existing recovery/pause/success-hold behaviour, and no partial credit at round zero.
- [ ] Exercise correctly keyed input and recovery through the public gameplay boundary and browser. Confirm a new formula using these steps can be added as content rather than another round-engine branch.
