# Excel arcade — solo first release

Status: ready-for-agent
Last consolidated: 2026-12-10

## Problem Statement

Finance professionals and Excel power users benefit from fluent keyboard workflows, but conventional shortcut lists do little to build muscle memory. They want fast, exciting repetition that feels like an over-the-top arcade game, with the required keys visible and immediate visual feedback.

## Solution

Build a browser-based, Windows-keyboard solo score attack. Players complete chords, ribbon sequences and short formula workflows against a 90-second clock. Recognised input lights up the displayed keys, drives an animated avatar and scripted spreadsheet illustrations, and earns large speed-sensitive scores. Arcade callouts, colourful reactive backgrounds and energetic music reward clean streaks and themed runs. The spreadsheet is a visual illusion; it does not execute Excel.

## User Stories

1. As a finance power user, I want finance-relevant Excel actions, so that practice applies to my daily work.
2. As a player, I want a single Start action, so that I can get into a round quickly.
3. As a player, I want a 90-second round, so that each attempt is focused and replayable.
4. As a player, I want the command and required keys always visible, so that I practise execution without guessing.
5. As a player, I want each accepted key or character to light up, so that I can follow my progress in one place.
6. As a player, I want chords to accept either constituent press order, so that natural keyboard movements work.
7. As a player, I want ordered prompts to teach a clear, efficient Excel path, so that I learn useful habits.
8. As a player, I want formula characters in the same area as shortcuts, so that my eyes do not need to move to a separate input area.
9. As a player, I want keyboard reference selection illustrated in the formula and sheet, so that the sequence is understandable.
10. As a player, I want F4 only where anchoring is useful, so that practice reflects sensible modelling workflows.
11. As a player, I want visible sheet changes as I enter keys, so that the action has a clear effect.
12. As a player, I want time to see the successful sheet change, so that completion feels satisfying.
13. As a player, I want a lively avatar and huge screen-wide celebrations, so that success feels like a video game.
14. As a player, I want quickly climbing scores and speed bonuses, so that faster execution feels rewarding.
15. As a player, I want streak multipliers, so that consecutive clean completions matter.
16. As a player, I want occasional related-prompt runs and special rewards, so that rounds have memorable peaks.
17. As a player, I want a giant X on mistakes while keeping correct progress, so that I can recover immediately.
18. As a player, I want longer allowances for longer tasks, so that formulas remain practical.
19. As a player, I want harder scenarios later in a round without shrinking the same task's timer, so that difficulty comes from the challenge.
20. As a player, I want varied prompt order without immediate repeats, so that replay is interesting.
21. As a player, I want focus loss to pause play, so that interruptions do not consume time.
22. As a player, I want an explicit countdown when resuming, so that I can reposition my hands.
23. As a player, I want points only for completed prompts before time expires, so that the result is clear.
24. As a player, I want an end-of-round summary and Replay action, so that I can immediately try again.
25. As a player, I want optional music and sound with remembered preferences, so that I control the experience.
26. As a player, I want reduced effects without changing scoring, so that I can reduce visual motion.
27. As a player, I want a compact readable play area in a full or half-width window, so that I can see the action without excessive eye movement.
28. As a content author, I want to add shortcuts and formulas as configured challenges, so that the curriculum can grow without rewriting the round loop.
29. As a maintainer, I want interchangeable visual and audio assets, so that the presentation can evolve independently of gameplay.
30. As a collaborator, I want brief targeted keyboard test pages with structured output, so that I can verify Windows behaviour efficiently.

## Implementation Decisions

### Runtime and boundaries

- First release is a browser client for Windows keyboards. Edge is the development baseline; Chrome receives focused compatibility checks. Mac, touch/mobile gameplay and online competition are deferred.
- Reimplement the production game using the prototype's validated behaviours and composition as references. The self-contained prototype remains an experiment, not a production architecture.
- Separate reusable input recognition and round progression from content definitions and presentation. Catalogue entries define identity, task/context, displayed input steps, difficulty variants, starting visual fixture, milestone cues, preset final appearance, deadline and point tier. Fixtures do not add sampling weight.
- New challenges using existing input patterns should be content additions. Genuinely new interactions may add reusable recognition steps. Do not implement a workbook model, formula parser/evaluator, dependency engine or general spreadsheet editing.
- Sheet cues are authored changes triggered by input milestones: selection/range highlights, formula text, formats, widths, trace arrows, row/column states and preset results. The expected keys determine correctness. The visual layer never determines whether Excel has been executed successfully.
- Score and current/final round summary remain in memory. Reload discards them. Persist sound/effects preferences only. No saved personal bests, result history, accounts, backend or database.

### Portability and repository delivery

- User explicitly requires the finished game to be portable and publicly playable on a website, with project storage moving to GitHub. Cloud preview URLs are development conveniences, not runtime dependencies.
- Deliver a conventional repository with reproducible dependency installation, a committed lockfile, documented local development/test/build commands and a static production build. Bundle game assets or address them through configurable deploy-safe URLs; no workspace attachment paths, absolute machine paths or hardcoded Cloud origins in the shipped game.
- Support deployment at a domain root or configured subdirectory without broken asset URLs. The first release needs only ordinary static web hosting and no private credentials, custom application server or database. GitHub is source/version storage; hosting provider can be selected later.
- Preserve the playable prototype, screenshots, decisions and asset provenance as versioned reference material when moving to GitHub. Do not rely on conversation memory or a running preview server to preserve the design.
- Approved implementation stack: TypeScript with Vite for portable builds; React for interface components; CSS/SVG for HUD and scripted sheet cues; Canvas/WebGL for background/character effects where appropriate. Keep keyboard/round logic framework-independent and visuals/audio replaceable. User approved this stack before ticket publication. It is not implemented yet.
- The initial build slice must establish the portable build; the final verification slice should smoke-check the built static output, including deployment-base asset paths. No repository creation, push or deployment has happened as part of this planning update.

### Launch content and workflow fidelity

- Target the researched 23 finance shortcut families: Number, Percentage, Currency, Bold, Outline Border, Fill Down, Fill Right, Paste Special values/formats/formulas, Jump to Data Edge, Select to Data Edge, Entire Row/Column Selection, AutoFit Columns, Accounting Format, Freeze Panes, Gridlines, Group/Ungroup, Trace Precedents/Dependents, AutoFilter, Insert Rows/Columns, Delete Rows/Columns, F4 Reference Cycling, AutoSum and Worksheet Navigation.
- Include six typed formula functions: AVERAGE, MIN, MAX, SUMIF, COUNTIF, XLOOKUP. AutoSum covers SUM; omit duplicate INDEX/MATCH and additional functions for now.
- Families describe coverage, not randomisation weight. Give each independently taught command an explicit catalogue identity; direction, fixture and difficulty variants remain inside that entry. Clarify entry identities when authoring content rather than weighting by the number of examples.
- Reuse existing primary-source research and the successful Windows Edge input trial broadly. Select the best practical workflow for each scenario, rather than merely any valid path. Use short targeted checks for new or uncertain cases; do not require a new exhaustive certification project.
- Exact language/layout/version support must describe the workflows and keyboards actually checked. Do not imply Linux scripted input proves native Windows behaviour. Never silently replace a real shortcut with an invented game-specific equivalent.
- Formula prompts type =FUNCTION in a single box with per-letter progress, case-insensitive letters. Prepared arguments/brackets/references then fill automatically with corresponding sheet highlights. Enter confirms; no manual argument/navigation/F4 steps in these six formula prompts (ticket21 supersedes prior pointing workflows).
- For anchoring steps, show and illustrate Excel's absolute/mixed/relative reference cycle in the relevant context; F4 is not an unconditional lock toggle.
- Reference-cycle training remains an independent shortcut. Prepared XLOOKUP arrays can show useful fixed references, but formula prompts do not require F4. Historical manual pointing workflows remain preserved in research and Git history.

### Input and recovery

- Chords recognise the required keys held together regardless of constituent press order. Ordered prompts accept the displayed action sequence; a step can itself be a chord.
- Ignore auto-repeat as fresh progress. Handle modifier release/carry-over so a held key cannot accidentally score repeatedly or complete a new prompt without its required fresh input.
- Reject wrong input, flash a brief giant X, reset the clean streak and retain accepted progress. Continue accepting input during error feedback. Correcting a mistake means continuing the displayed path, not editing a general-purpose formula buffer.
- Prompt timeout resets the streak and advances. There is no Skip action.
- Focus loss pauses round and prompt timers, preserves logical progress and clears held-key tracking. Resume explicitly with a three-second countdown before time/input resumes. Manual pause uses the same behaviour.

### Round, sampling and balance

- One active prompt within a 90-second solo round. Music and animation frames never define input timing.
- Randomise catalogue entries using a shuffled bag with equal weight per entry; select fixtures afterward. Avoid immediate repeats across bags. Keep any debug seed in memory only.
- Increase scenario complexity around 30 and 60 seconds of round time. Where no harder variant exists, retain available content. Do not shorten the same scenario's deadline or hide input hints.
- Starting bases and allowances: quick chord 10,000 points / 5 seconds; ribbon or multi-step 25,000 / 10 seconds; formula 60,000 / 30 seconds. Longer content may override. All are configurable starting balance values.
- Completion award is the rounded result of base × (1 + remaining prompt-time fraction) × clean-streak multiplier. Clamp the fraction to 0–1. Pauses/countdowns do not consume prompt time.
- Multipliers: 1x initially, 2x at five clean completions, 3x at ten, 4x at twenty. The threshold completion uses its new multiplier. A recovered prompt earns at the reset multiplier and does not count as clean; the next clean prompt begins a new streak.
- Themed runs group two or three compatible distinct entries by reordering the unused bag, without inserting duplicates. Start with a 25% chance at eligible boundaries and at least five ordinary prompts between runs. If compatible entries are unavailable, continue normal play.
- A flawless themed run adds its combined base points as an unmultiplied bonus plus special flair. Mistake or timeout forfeits that run bonus, retaining already-awarded points. No bonus for an unfinished run at round end.
- After completion, hold the successful sheet for 1.1 seconds; ignore input, continue the round clock, and start the next prompt's full allowance after the hold. Full/reduced FX share this duration. Preserve the hold phase across pause/resume.
- At round zero, end input immediately. An unfinished prompt earns zero; earned points remain. Award a completion only if input occurs before the deadline, independent of visual animation timing. Show current-round total, completed prompts, errors/timeouts, best streak, clean runs and Replay. Do not save the result.

### Presentation and replaceable assets

- Use the user-selected B · Split deck composition: sheet on the left, command/instructions and keys immediately beside the result column, score/timer/avatar peripheral on the right. Keep the focus area compact; narrow windows may stack without horizontal overflow. Preserve the earlier prototype and screenshots as historical references.
- Keep growing formula text above the sheet as well as character hints in the shared input area. Changed cells get a delayed glow/sparkle during the success hold. Separate avatar effects vertically from input hints; major callouts intentionally blast across the viewport.
- First public-playtest correction: compare three playable compact layouts (Focus stack, Split deck, Sheet dock) that cluster command/instructions, key hints, an illustrative ribbon and sheet. Keep score/avatar peripheral. After comparing the options, the user chose B · Split deck. The user subsequently retired A/C and the comparison selector: maintain only the sheet-left/key-hints-adjacent layout, with score/avatar peripheral. Historical experiments remain reference material. Refine the single layout in ticket 20 after full content/presentation (16–18), before final verification (19). No new ribbon-sequence recognition is implied by the visual ribbon.
- Reserve major viewport-wide word callouts for earned streak/achievement milestones, not every successful prompt. Ordinary success retains score updates, small point gains, avatar reaction and changed-cell feedback. Starting milestone thresholds are configurable at 5, 10, 20, 30 and 50 clean completions; pause/resume must not replay an earned callout.
- Art direction draws on Jet Set Radio, Tetris Effect, DDR and Wipeout: chunky outlined typography, angular HUD accents, saturated lime/cyan/magenta/amber, floating geometry, layered particles and exaggerated score/action feedback. Reactions intensify with streaks and special achievements.
- Additional user references: Liquid Shape Distortions for liquid WebGL motion/distortion and HYPERPOP's vaporwave article for chromatic text separation, holographic borders, gradients and restrained scanlines. Liquid Shape Distortions is an MIT-licensed adaptation candidate with notices retained. HYPERPOP repository is AGPL-3.0-or-later; use its visual techniques as inspiration for independently authored effects unless deliberately adopting that license. Keep these effects behind clear gameplay information; pulses follow completion/streak events. Background presets remain replaceable and reduced-FX compatible. Neither reference has yet been integrated or game-performance-tested.
- User also identifies Jesus On E's via Exotica as a rave/demoscene feel reference, describing its raver visuals and ProTracker connection. Preserve that influence alongside the other references. Potential treatments include palette cycling, plasma-like colour, looping tunnels and kaleidoscopic geometry, chosen during visual implementation. These are design interpretations, not verified descriptions of the linked demo: its article was blocked by browser verification. No reuse rights or demo assets are assumed.
- Four user-provided demo stills now provide directly inspected visual guidance: electric-blue curved trails/overlapping forms with red-white highlights; red-white angular wireframe fans on black; repeated small shaded polygons on acid yellow; and stacked neon raster bands/columns. Prioritise bold limited palettes, pixel edges, repeated geometry and distinct replaceable scenes alongside the liquid effect option. Trail motion, rotating fans, phased polygon fields and wobbling bands are candidate adaptations inferred from stills, not observed animation. Keep them behind readable foreground panels; achievements may intensify/switch presets.
- Prefer suitable royalty-free existing graphics/effects and procedural code over creating every asset from scratch. Research and adapt assets to the established look. Keep avatar, background/effect presets and audio replaceable through asset identifiers/configuration rather than embedding their selection in recognition/scoring logic. Retain source/license records for adopted assets and code.
- Use one initial music track: the user-selected Pixabay “БИТВА ( Acid Breaks ) - ВЛАДИСЛАВ ЗАВОРИН,” track 471277. It has been downloaded, identified as an MP3 of approximately 4:24, and retained with source metadata and license summary. Music is game accompaniment, not a timing mechanic. Use default suitably licensed sounds initially for input/success/error/milestone feedback. Preserve easy replacement and later addition of tracks and sounds.
- Start audio after user interaction, provide sound controls, and preserve preferences. Reduced FX removes major motion/flying text and reduces background intensity while retaining readable progress and score feedback. Presentation choices do not alter scoring.

## Testing Decisions

- Latest user instruction (2026-12-10, after ticket16): minimise agent tokens and processing. Use fast targeted engine tests/typecheck/build. Browser automation is exceptional for a specific cheap wiring check; do not routinely run catalogue walks, viewport/screenshot sweeps or the full browser-script matrix. At each stage give the user concise manual pass criteria for visual/audio feel and native behaviour. Provide small hosted keyboard tests with structured downloadable output for genuine input uncertainty. Record agent checks and pending/completed user checks separately; existing broad browser evidence is historical, not a recurring requirement.

- Use the public gameplay boundary—keyboard events plus elapsed time—as the primary testing seam, observing progress, phase and awards. These expectations were confirmed through the planning exchange; no new testing infrastructure or Excel execution requirement is introduced. Test externally observable keyboard recognition and round behaviour at that boundary. Cover successful chords/sequences, per-character progress, preserved progress after mistakes, repeat/modifier handling, deadlines, no partial points, pause/countdown, success hold and themed-run awards. Use controlled time where it makes timing checks cheap and reliable.
- The sheet is illustrative. Review whether its scripted cues make the action clear and plausible; do not test formula evaluation or spreadsheet execution. User explicitly rejected recreating Excel or requiring calculated-sheet verification.
- Trust the existing research and initial Windows Edge keyboard results as baseline evidence. Existing input logger/export and three-family prototype are prior art; there is no production test suite to extend yet. Previous Chromium automation established basic mechanics and responsive rendering, within its stated scope.
- Agent handles inexpensive repeatable recognition/timer checks; only a specific cheap wiring uncertainty justifies browser automation. Delegate normal stage checks for Start/Resume/Replay, layout, preferences, assets and audio/visual feel to the user with concise pass criteria when that is faster. Avoid exhaustive visual snapshots or tests that mirror implementation.
- For native Windows/browser questions that are faster for the user, provide short focused hosted mini-tests with a downloadable structured export. Include test ID/version, expected path, observed key events, pass/fail and browser-side-effect observations, with relevant browser/layout context. User performs the small batch and returns output, following the initial keyboard-test workflow. Do not repeat the whole matrix when existing evidence covers it.
- Focus follow-up checks on new/uncertain paths, overlapping modifiers, repeated sequence letters, rapid input and focus interruption; check representative Edge/Chrome behaviour. Resolve observed failures directly and keep evidence limitations visible, without making broad unsupported certification claims.
- Playtest feel, readability, scoring balance and the selected assets. These checks are not replaced by passing synthetic input tests.

## Out of Scope

- A functioning Excel clone, workbook execution, arbitrary formula evaluation or general sheet editing.
- Accounts, online services, saved personal bests/history, databases, leaderboards or live multiplayer.
- Mac-specific shortcuts and mobile/touch gameplay.
- Beat-matched timing, hidden-key recall modes, Skip control and partial-prompt scoring.
- Broad formula expansion beyond the approved six functions.
- Custom creation of every asset, a multi-track music system for launch, or an exhaustive revalidation campaign duplicating the existing evidence.
- Publishing/deploying the finished product as part of this specification step.

## Further Notes

Build in playable stages: (1) production vertical slice containing a chord, ribbon path and formula with complete round loop; (2) catalogue, complexity and scoring/themed-run expansion; (3) full arcade presentation with replaceable sourced/procedural assets, single track, default sounds and preferences; (4) focused Windows/browser mini-tests and gameplay tuning. Run targeted content checks alongside expansion, rather than postponing feedback until the end.

The later competition roadmap starts with a separate architecture effort for durable scores and leaderboards, followed by multiplayer. Keep gameplay independent of storage/services now without building speculative online infrastructure.

Additional user-supplied feel references are the oldskoolrave Reddit thread (1oziuaa) and YouTube video 0MjNsNW8DvM, preserved in the visual-reference notes. Access was blocked during review, so their specific audiovisual content has not been inspected. Revisit them as inspiration during asset/presentation work; they do not replace the selected soundtrack or change gameplay timing.

Decision provenance: the local decision map and resolved scoring/simulation/readiness tickets, finance shortcut research, initial Windows Edge structured export, playable prototype and latest reference-pass screenshot. Later user corrections take precedence over older drafts, particularly scripted sheet behaviour, conditional F4, current composition, no saved scores and lightweight verification.

Next planning step is to split this spec into playable implementation tickets with dependencies. The prototype and downloaded assets are preserved; this spec does not claim production implementation is complete.


Supporting sources:

- [Decision map](map.md) and [latest-state checkpoint](CHECKPOINT.md).
- [Approved scoring rules](issues/05-score-and-round-rules.md), [scripted sheet and engine boundaries](issues/06-sheet-and-game-boundaries.md), and [spec readiness](issues/07-spec-readiness.md).
- [Finance content catalogue](launch-catalogue-draft.md), [practitioner research](research/finance-practitioner-followup.md), and [Windows Edge first-pass evidence](research/windows-edge-first-pass.md). Historical draft sections are superseded by the decisions consolidated above.
- [Playable prototype](prototype/play.html) and [latest visual capture](prototype/screenshots/08-arcade-reference-pass.png).
- [Trippy visual references and reuse notes](research/trippy-visual-references.md).
- [Downloaded audio and provenance](assets/README.md).

### Ticket18 visual rework (latest user correction)

The first background implementation was not accepted. Develop and iterate moving patterns outside the game in chat before integrating a revised set. Aim for researched90s acid-house/rave visual energy; every correct completed prompt must visibly affect every preset. Keep manual switching and automatically switch scenes every20 seconds. Use active-play timing that freezes while paused. Ticket20 remains after accepted background rework.

### Approved ten-pattern integration direction

Latest user instruction authorizes integration. Select10around the favourites Fractal overdose,Acid xerox,Seahorse spiral,Psychotropic ink and Chrome eclipse. Preserve dense flyer-like shapes, coherent fluorescent palettes, rough texture and surreal early-CG forms. Rotate colours independently of each fixed pattern identity. Chrome must use the same palette family. Every completion visibly affects current surface; manual switching and20-second active-play rotation required. Prior standalone-only instruction is superseded; preserved studies remain reference material.

## Input feel correction — 2026-12-10 (ticket21)

User requested a new implementation slice before final layout refinement:21 → 20 → 19. This decision supersedes earlier requirements for individual character boxes and manual formula-argument construction.

- Larger visually distinct, differently coloured + (together/chords) and → (then/ordered steps), with meaning clear beyond colour alone.
- Typed words occupy one box with progressive per-letter highlights, including function names.
- For all six formula functions, type =FUNCTION; prepared arguments, parentheses and references then automatically fill and light up. Enter confirms. Keep formula text above the sheet and illustrate prepared references. No manual argument typing/navigation/F4 in those formula prompts; standalone F4 training remains. This is game assistance, not native Excel autocomplete.
- Delete row: Shift + Space → Ctrl + Minus. Delete column: Ctrl + Space → Ctrl + Minus. Begin with a cell, illustrate whole-axis selection before deletion; two ordered two-key chords, four displayed key actions. Keep standalone selection exercises.
- Existing input recovery/scoring/pause rules, accepted presentation and portable static architecture remain. Ticket21 owns focused checks and any documented allowance tuning; ticket20 refines the resulting layout.

Ticket21 implementation tuning: formula allowance15s for all six abbreviated inputs (formerly30/45s), base60000 retained; combined select/delete uses existing ordered tier25000points/10s. User playtest pending.

## Selected formula presentation — 2026-12-10

User selected option2, Boxed name, from the five-format temporary tester. Only =FUNCTION is in a keycap, with per-letter accepted highlights. Prepared arguments sit outside the box at the same font size, dim before the last function letter and coloured afterward. Enter remains a separate keycap after the sequence arrow. Integrated in public version16; tester preserved. Recognition and formula workflow unchanged.

## Layout refinement — ticket20, 2026-12-10

Retain the single Split deck and chosen boxed formula name. Desktop deck capped1080px with22px peripheral gap and16px sheet/command gap, near-balanced columns to give keys/arguments more space. Viewport-aware500–640px minimum desktop height resets for compact stacked fallback at900px. Improve sheet/ribbon/formula labels, authored metric/value column proportions and long-input wrapping while preserving AutoFit. User verifies full/half-monitor feel; no broad browser campaign. Music expansion is deferred as22 after current19.

## Live chord cue patch — ticket23, 2026-12-10

Required chord keycaps reflect currently held eligible physical keys, not prior taps. Releasing before completion unlights without a miss; whole chord must overlap to complete. Same per-key cue for the current compound step, while completed ordered steps retain logical acceptance. Existing recognizer already enforced simultaneous hold. Ship with20 before19; music22 remains deferred.

Latest user rules2026-12-10 supersede prior checklists: full-screen laptop/monitor only, no half-screen checks. Agent cheap/fast automated tests/typecheck/build only. ALL browser checks/captures belong to user, no exceptions for agent browser wiring. Use short questions, minimal mockup sites or structured user-returned outputs when useful. Self-explanatory code; no Markdown in application code; WORKING_RULES.txt is authoritative.

## Direct full-screen composition revision — 2026-12-10

User superseded workshop-driven layout exploration with direct instructions. Expand game to near-full laptop/monitor screen (cap1760px); input slightly wider than sheet1.08:1. Increase both font sets while keeping sheet smaller. Widen score without increasing height, compact stats horizontally and enlarge avatar below. Remove shared sheet/input frame and strong left divider; translucent input has its own thin yellow outline, sheet stays opaque. Inner18–24px gap remains smaller than peripheral28–38px gap. Remove listed HUD clutter per design/layout-declutter-feedback.json, retain execution window/time without level. Game logic unchanged; user verifies all visual behavior.

## Prompt focus and editorial copy — 2026-12-10

Latest user feedback supersedes centred prompt placement and prior width ratio: group instructions/keys in the upper-third region, reduce input width relative to sheet (1:.98) and increase sidebar260–350px. Make point gains above avatar larger/brighter with punchy motion, keeping ReducedFX static. Restore small yellow text above the command as authored, pithy action-specific newspaper-style wordplay, not the old generic YOURMOVE label.34headline entries in presentation/challenge-headlines.ts; future challenges should receive their own. Gameplay unchanged; browser review user-owned.

## Contextual instructions and avatar run progress — 2026-12-10

Formula prompts describe the action/use case rather than typing mechanics, and successful instruction text is Complete!. Preserve editorial headlines. Replace the themedrunbanner aboveinstructions with a brief full-screen theme+instruction intro that shrinks towardavatar, then a compact theme/successcounter/halo. Count successful prompts only, nottimeouts; mistakes retainprogress but loseflawlessbonus as before. Finalcleanrun triggers an obvious bonuscaption/halo/burst using the existing award. Pause dismisses intro without replay, counters persist; ReducedFX static. This extends presentation, not scoring.

## Display name and award flight — 2026-12-10

Product display name is ExcelReloaded: Excel in white, Reloaded in yellow, matching the existing split style. Floating avatar point gains rise toward the score box before fading; flight distance uses shared actor dimensions and avatar container height. Prior runpresentation accepted by user as Perfect. Internal preference/export identifiers and historical references are unchanged.

## Insertion path correction — 2026-12-10

Choose select-then-insert to mirrordelete: Shift+Space row or Ctrl+Space column, then Ctrl+Shift+Equal (Shift+= produces+). Beginfromcell, visiblyselectentireaxis beforeinsertion; noInsertdialog in chosenpath. Existingidentity/weight retained, orderedtier25k/10s. Decision research/insert-workflow-decision.json.

## Both insertion use cases — 2026-12-10 (supersedes previous single-route decision)

User explicitly wants both. Single row/column: Ctrl+Shift+Equal opens visibleInsertdialog, R/C selectsEntireRow/Column, Enter appliesone. Multiple rows: Shift+Space, Shift+Down selectsrows3:4, Ctrl+Shift+Equal inserts2blankrows. Distinctinsert-many-rows entry; originalsingleentry keepsrow/columnvariants.35equal-weightentries (29shortcuts+6formula), same23families. Bothordered25k/10s. Dialogtitle/options/choice and commandtitle can vary by scenario.

## Music library — ticket22, 2026-12-11

14bundledtracks: originalAcidBreaks plus13unique userselectedPixabay recordings. Start/Replay choosesrandomly withoutimmediaterepeat; pause stopsinstantly andresume retainsposition, roundresults fadesover1second thenpauses. OneAudio/preloadnone, onlyselectedfileloads, no songhistorypersistence. Musicbutton tooltip showstracktitle; independentMusic/Sounds/FXcontrols preserved. Newsourcefiles encoded192kbps, rawsource metadata+download/derivedhashes andlicensetextsnapshot retained. Playback/volumebalance browsercheck user-owned.
