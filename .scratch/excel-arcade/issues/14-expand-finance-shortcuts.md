# 14: Expand the finance shortcut catalogue

**What to build:** A player encounters the agreed finance shortcut families with appropriate sheet illustrations and consistently visible researched keyboard paths.

**Blocked by:** 12: Play ribbon-sequence challenges, 13: Build formulas through keyboard input.

**Status:** ready-for-human

Spec: [Excel arcade — solo first release](../spec.md).

- [x] Cover the 23 agreed families: number/percentage/currency, bold, outline border, Fill Down/Right, Paste Special values/formats/formulas, data-edge movement/selection, entire row/column selection, AutoFit, accounting, freeze panes, gridlines, group/ungroup, trace precedents/dependents, filter, insert/delete rows/columns, contextual F4, AutoSum and worksheet navigation.
- [x] Assign explicit identities to independently taught commands; keep fixture/directional/difficulty variants inside the corresponding entry and avoid accidental weighting from duplicate examples.
- [x] Reuse research and earlier Windows trials. Choose the best practical workflow for the staged task and preserve exact contextual meaning, including necessary menu confirmation keys. Do not teach invented equivalents.
- [x] Add each prompt as input metadata plus a prepared sheet and authored cue changes. Refresh scenarios independently between prompts; hints remain visible throughout.
- [x] Teach F4 reference cycling through relative/absolute/mixed modes only where meaningful, without turning it into an unconditional lock toggle.
- [x] Provide suitable complexity variants and per-content allowance overrides without shrinking the same variant deadline. Content remains easy to extend.
- [x] Run inexpensive recognition/content checks and correct-key playthroughs. Only new/uncertain native paths need small follow-up batches; record observed failures rather than repeat exhaustive certification.

## Implementation — 2026-12-10

Implemented in `b89150f` with content-metadata review cleanup `6a37642`. The pool contains28 shortcut entries across23 families plus the existing AVERAGE entry. Command identities retain equal bag weight; directional/context/difficulty variants are selected afterward. The lowest available difficulty is used until ticket16 introduces escalation. Sheet cues are authored snapshots, never Excel execution.

Added horizontal fill, prepared Paste Special paths with Enter confirmation, edge/structural selections, Accounting, freeze/gridline/group/filter cues, authored traces, row/column changes, full contextual F4 reference cycle with mixed-reference variants, AutoSum confirmation and worksheet navigation.

The user directly checked Windows Excel: Alt,H,K is Comma Style; Alt,H,A,N opens the Accounting currency dropdown; Enter applies the system-default currency. The user authorised a US-dollar default in the simulation, displaying9999 as `$ 9,999.00`. This is recorded in `research/accounting-user-check.json` and supersedes the earlier shorthand/candidate.

Verification:66 tests, typecheck/build, catalogue browser pass completing all29 entries with zero errors/timeouts and responsive checks at1440/960/390, plus formula/ribbon/round/layout regressions. Both independent review axes have no remaining actionable findings. Native evidence is scoped to the user check and existing baseline; no broad new Windows certification claimed. Published to the existing public Site version7. See `implementation-14.json`.

## User correction — visible Paste Special workflow

User requested either Alt,E,S with popup or Alt,H,V with dropdown, emphasising visible interface feedback. Chosen path: Alt,E,S → visible Paste Special → V/F/T → Enter. All three entries now display the popup after S, highlight the selected option and apply only on Enter. This supersedes Ctrl+Alt+V in the initial implementation. 66tests and focused paste/catalogue/layout browser checks pass.
