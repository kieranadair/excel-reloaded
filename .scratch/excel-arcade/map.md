# Excel shortcut arcade — decision map

Label: wayfinder:map

## Destination

Find the way to a build-ready specification for a solo Windows-keyboard browser arcade game teaching finance-relevant Excel shortcuts and formula entry, with a roadmap for later leaderboards and multiplayer.

## Notes

- Latest-state checkpoint: [Resume here](CHECKPOINT.md). Read it before relying on older visual/input notes; later playtests supersede the initial B layout and mandatory F4 examples.

- [Confirmed product direction](brief.md) records the user-approved starting constraints.
- Consult `grilling` and `domain-modeling` for decision sessions; `research` for fact gathering; `prototype` for the visual-direction ticket.
- Use local Markdown tracker conventions in `docs/agents/issue-tracker.md`. Work one human decision ticket per session. Claim before work; resolve with an Answer and append a named context pointer here.
- Research assets live in `research/`. This workspace has no Git repository or remote; keep findings locally rather than inventing a push destination.
- Windows Edge is the accepted development baseline; Chrome validation is required before release. Initial Windows evidence: [first Edge pass](research/windows-edge-first-pass.md) captured all 12 trial shortcuts cleanly, including Alt sequences in a normal tab. Wider release validation remains open.
- Planning only: prototypes investigate decisions; production implementation and final spec authoring happen after handoff.

## Decisions so far

- [Rank Windows Excel shortcuts for finance players](issues/01-rank-finance-shortcuts.md): 40 documented command families ranked editorially, with 20 provisional launch choices; final selection remains open.
- [Establish browser input and spreadsheet simulation feasibility](issues/02-browser-and-sheet-feasibility.md): a custom sheet is the recommended approach, while real Windows input validation remains a launch-selection gate.

- [Choose the arcade screen and feedback direction](issues/04-arcade-screen-direction.md): accepted compact, taller B layout; keys and avatar left, clear sheet right, ghosted sheet behind avatar, with avatar effects kept below keys.

- [Validate the candidate shortcuts on Windows browsers](issues/08-validate-windows-input.md): initial development feasibility established for 12 shortcuts on Windows Edge; full catalogue and Chrome checks remain a separate release gate.

- [Choose the launch shortcut set](issues/03-choose-launch-shortcuts.md): finance-heavy shortcut coverage plus six formula functions, combining typing, keyboard range selection and F4 anchoring; exact paths remain validation-gated.

- [Choose the sheet simulation and game boundaries](issues/06-sheet-and-game-boundaries.md): reusable keyboard-driven gameplay with scripted sheet visuals; verified displayed workflows; preferences-only persistence and no saved scores.

- [Set scoring and round rules](issues/05-score-and-round-rules.md): approved configurable starting scores/deadlines, streak multipliers, occasional themed-run bonuses and 1.1-second success hold with round clock running.

- [Confirm readiness for the build-ready spec](issues/07-spec-readiness.md): staged build approved; reuse researched content and keyboard evidence, source replaceable assets, run lightweight targeted follow-up checks. [Build-ready specification](spec.md).

## Active experiment

- [Playtest chords, ribbon sequences and formula reference selection](issues/10-playable-input-prototype.md) investigates the input model and arcade feel before finalising scoring and simulation boundaries.

## Next phase

Build-ready specification is published. Split it into playable implementation tickets next. Specific royalty-free visual/default sound selections and any small Windows test gaps are implementation work within the approved direction. Existing prototype remains primary-source evidence, not production code.

## Out of scope

- Production game implementation and deployment during this planning effort.
- Mac shortcuts and mobile/touch play in the first release.
- First-release accounts, database, online leaderboards and live multiplayer; competition belongs on the later roadmap.
- Beat-matched timing and modes that hide the required keys.
- Full Excel compatibility or a general-purpose spreadsheet editor.

## Latest visual feedback

User says current prototype looks great; requested a little more centre separation and supplied Jet Set Radio / Tetris Effect / DDR / Wipeout references. Applied spacing and original arcade styling pass; see [playtest notes](issues/10-playable-input-prototype.md) and [checkpoint](CHECKPOINT.md).
