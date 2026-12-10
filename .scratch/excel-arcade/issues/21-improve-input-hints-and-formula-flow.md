# 21: Improve input hints and formula flow

**What to build:** Make the displayed input easier to read and more satisfying to complete: distinct chord/sequence separators, grouped words, automatic formula arguments and select-then-delete challenges.

**Blocked by:** 14: Expand the finance shortcut catalogue, 15: Complete the six-formula catalogue. Both implemented.

**Status:** ready-for-human

**Completion:** completed and accepted by user, 2026-12-10 (public version24).

Spec: [Excel arcade — solo first release](../spec.md).

User requested this additional ticket on 2026-12-10 before proceeding to the previously scheduled layout refinement. Execution order: **21 → 20 → 19**. Implemented; focused user playtest pending. Evidence: [implementation-21.json](../implementation-21.json).

## Acceptance criteria

- [x] Enlarge the + separator inside chords and the → separator between ordered steps. Give them distinct colours and silhouettes/spacing so their meaning is clear without relying on colour alone. A brief readable cue explains “together” versus “then”. Keep keys and accepted/current/pending states legible against all accepted backgrounds and in Reduced FX.
- [x] Render contiguous typed words such as XLOOKUP in one shared box, with individual letters lighting/filling progressively as accepted. Preserve character-by-character recognition, case-insensitive function names, mistakes retaining accepted progress, and visible upcoming letters. Do not require a separate box per character. Keep Enter and other physical-key actions distinguishable from word content.
- [x] Apply the simpler formula flow to all six functions: the player types only =FUNCTION, then the authored parentheses, arguments, references, criteria, separators and closing bracket automatically fill and light up as a group. Display the prepared argument suffix in a subdued pending state before completion so the expected result is clear. Retain Enter as the explicit confirmation step; automatic filling itself earns no separate completion or points. Example: =XLOOKUP → prepared (B6,$B$2:$B$5,$C$2:$C$5) → Enter.
- [x] Remove manual argument typing, range-navigation chords and F4 steps from these six formula prompts. Show the corresponding prepared cell/range highlights and the full formula above the sheet after the function name is accepted. Keep the independent F4 reference-cycle shortcut. This is an authored game convenience, not a claim that native Excel automatically supplies arguments.
- [x] Express the grouped input and authored automatic reveal as reusable content/presentation capabilities. Keep the generic keyboard engine independent of particular function names; adding another formula should be straightforward. No formula evaluator or workbook model. Preserve the existing six-function catalogue and equal entry weighting.
- [x] Replace preselected delete row/column challenges with an ordered pair of two-key chords: row **Shift + Space → Ctrl + −**; column **Ctrl + Space → Ctrl + −**. These are four displayed key actions across two chords, not four keys held simultaneously. Begin with a cell selected, visibly select the entire row/column after the first chord, then illustrate deletion only after the second. Match Ctrl + Minus (no Shift). Support release/valid modifier rollover, preserve accepted selection after a mistake, and require selection before deletion. Keep standalone selection prompts and existing family/entry identities; do not add randomisation weight through variants.
- [x] Use the existing ordered-prompt policy for the newly combined deletion workflow. Review formula allowances against the shorter required input and tune through existing configuration if appropriate; document any balance change. Preserve round timing, clean streaks, success hold, pause/recovery, earned milestone behaviour and no unfinished award at zero.
- [x] Agent runs only fast relevant controlled-input tests, typecheck/build and whitespace checks: grouped progress/wrong letters, automatic reveal boundary, Enter completion, ordered selection/deletion and modifier handling. User checks readability/feel, both delete variants, and one short plus one long formula through concise pass criteria. No broad browser matrices or screenshots by default.
- [x] Update current spec/checkpoint and implementation evidence when complete; distinguish agent verification, pending user checks and acceptance. Preserve the prototype, historical formula research, accepted background/audio assets and all previous evidence.

## Comments

2026-12-10: Requested directly by user. Enter confirmation and prepared pending suffix are implementation interpretations recorded explicitly here. This decision supersedes the old formula requirement to manually construct arguments using navigation and F4. It does not change native shortcut paths elsewhere. Ticket20 should refine the layout after these input changes, and ticket19 should validate the simplified current flow rather than obsolete multi-argument pointing paths.

2026-12-10 implementation: commits1ca6b7f and22fd967. 99tests passed, targeted9tests and production build passed after review fixes. Formula allowances now15s (previous30/45s) for shortened input, formula base60000 retained; select/delete now ordered tier25000/10s. Browser/native playtest remains pending, not accepted. See evidence for concise user pass criteria. Publication recorded separately.

2026-12-10: Both review rechecks clear. Published to existing public Site as version14; implementation-21.json and public-preview.json record IDs and source. User playtest pending.

2026-12-10 user feedback: formula layout still clunky. Pause integration/layout work and compare five minimal interactive formats at public/formula-entry-lab.html (separate public test route). Same-size function/arguments; compare floating, name-only keycap, underline, Enter below, soft name capsule; precoloured vs completion-coloured args. Main game unchanged. Await preference before integrating. Evidence design/formula-entry-lab.json.

2026-12-10: User: “Boxed name is the clear winner.” Integrated option2: name-only box, same-size unboxed arguments colour after final letter. Runtime dbd66aa; public version16. Build/typecheck and both focused reviews pass. Await integrated revision feedback; selection approval does not imply all ticket criteria accepted.

2026-12-10 final acceptance: User: “All looking good. Finish this ticket.” Current publicversion24 accepted. Ticket20 and its input/chord follow-ups are complete. No fresh exhaustive native certification claimed. Ticket19 is next when requested; music22 remains deferred until after19.
