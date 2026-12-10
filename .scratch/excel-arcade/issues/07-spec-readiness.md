# Confirm readiness for the build-ready spec

Type: grilling
Status: resolved
Blocked by: 04, 05, 06

## Question

Do the resolved decisions specify enough observable behaviour and acceptance criteria to hand off the solo first release? Resolve or explicitly defer remaining blockers, agree a staged build outline and roadmap, and confirm readiness for a separate spec-writing handoff. This ticket does not implement the game.

## Readiness review — proposed for confirmation

Scoring and sheet/game boundaries are resolved. Positive prototype feedback establishes the main visual/input direction; retain latest spacing and reference pass as the art target. Remaining work can be specified as build/release acceptance work rather than more exploratory prototypes.

Proposed launch target: researched 23 shortcut families plus approved six formula functions, with per-variant exact path/context verification. Family groupings are not sampling entries; specification must enumerate independently sampled command entries so grouped variants do not accidentally change weighting. Any unverified/unsafe browser shortcut stays outside the release pool; do not silently invent a substitute. Target English Windows Microsoft 365 Excel workflows initially (XLOOKUP available); actual keyboard-layout coverage and browser/Excel versions must be explicitly recorded by release validation, not inferred from Linux tests.

Proposed staged build:
1. Production playable vertical slice: one chord, ribbon path and formula; reusable input/round engine, always-visible hints, scripted sheet cues, full round/pause/results loop.
2. Expand verified catalogue, difficulty variants, scoring/streaks/themed runs and data-driven visual milestones.
3. Complete original avatar/HUD/effects/audio, latest compact layout/spacing, music and sound controls, reduced FX, browser preference storage; no saved scores/history.
4. Real Windows Edge and Chrome keyboard/workflow verification plus representative player playtesting and balance tuning before release. Full catalogue checks can run alongside content work; final gate remains required.

Presentation recommendation: original or appropriately licensed art/audio, including energetic electro-breaks music and original arcade callouts. Supplied game screenshots are aesthetic references. No purchases or third-party service dependency assumed. Music starts only after user interaction, remains optional and unrelated to input timing. Exact production assets can be chosen during build within the agreed direction.

Testing boundary: input recognition/round behaviour and manual correctly-keyed scenario playthroughs. Scripted sheet is reviewed for plausible clear visuals, not calculation fidelity. No Excel execution engine or calculated-sheet result test requirement.

Later roadmap: durable scores, accounts/leaderboards, then multiplayer; separate architecture effort. Current release needs no backend, database or competition services.

Pending user confirmation of catalogue launch target, asset sourcing approach and staged spec handoff. Do not mark resolved or publish final spec from this draft alone.

## Answer

User approved the staged build and clarified final scope/approach. Proceed to specification using researched finance shortcut content and six agreed formulas. Trust the existing research and successful keyboard evidence broadly. Keep follow-up verification quick and targeted; use agent-run checks where easy and short user-run Windows mini-test sites with structured exports where faster. Do not impose the previously proposed exhaustive full-catalogue revalidation campaign or calculated-sheet tests.

For graphics/effects, research and use suitable royalty-free existing assets and procedural code matching the supplied style references; creating every asset from scratch is unnecessary. Use one user-selected Pixabay track and suitable default sounds initially. Keep music/sounds/visual assets replaceable and extensible. Retain source/license records. User track 471277 downloaded successfully as an MP3 (~4:24) with source metadata/license summary; no manual upload needed.

Build stages accepted: complete production playable vertical slice, catalogue/scoring expansion, arcade presentation/audio, then focused compatibility and player tuning, with small checks alongside content work. No scores/history persistence or online infrastructure now. Ready for spec; testing expectations have been checked and corrected through the user exchange. Published build-ready specification: ../spec.md, Status: ready-for-agent. Next is implementation-ticket breakdown, not direct promotion of prototype code.
