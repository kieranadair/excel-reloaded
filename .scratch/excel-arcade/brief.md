# Confirmed product direction

- Audience: Excel nerds and power users, especially finance professionals.
- Platform: Windows keyboard and desktop browser. Mac support is outside the first release.
- Main mode: provisional 90-second solo score attack; maximise points through fast, accurate shortcut entry. Music creates energy, never determines input timing.
- One active command at a time; the next appears immediately after completion. Each command gets a suitable fresh sheet state.
- Command text and required keys are always visible. Keys light up as entered. Support simultaneous chords and sequential ribbon shortcuts.
- Presentation: hyper, colourful old arcade energy, DDR excitement, Tekken-like SUPER MOVE callouts, avatar moves, explosions, and escalating streak effects. Electro-breaks music inspired by 90s/00s racing games; specific assets remain undecided.
- A stylised spreadsheet simulation changes visibly as shortcuts are performed. No lengthy demonstration interrupts play.
- Research a broad Excel shortcut catalogue, rank usefulness for finance users, and recommend a curated first-release selection across formatting, navigation, selection, and ribbon commands. Do not assume popularity has been proven.
- First release is solo only. No accounts, database, online rankings, or live multiplayer. Preserve a sensible path to adding competition later.
- Planning ends at a build-ready spec and roadmap; this effort does not build or ship the game.

- Confirmed development baseline: Windows Edge. Validate Chrome before release; Edge-only first-pass evidence does not establish Chrome support.

## Formula-entry scope correction

User explicitly includes formula-writing prompts in the first-release content scope. Treat typing as sequential input with a staged financial sheet: the formula appears as typed and referenced ranges highlight alongside it. Keep required input visible, consistent with the existing always-visible-key decision. Exact formula list, prompt length, editing behaviour and round mix remain to be agreed. A general-purpose workbook editor is not implied.

## Confirmed formula coverage and keyboard reference selection

User approved six typed functions: AVERAGE, MIN, MAX, SUMIF, COUNTIF and XLOOKUP. SUM remains AutoSum via Alt+=; avoid duplicate INDEX/MATCH coverage. Formula prompts must combine typing with keyboard cell/range selection rather than requiring manually typed lookup-cell addresses. Show the growing formula and highlight referenced sheet cells/ranges. Include F4 reference locking in appropriate challenges; cycle through Excel reference modes rather than treating F4 as an unconditional lock toggle. Exact reference-selection/edit-mode behavior, movement paths, permitted alternatives, corrections and scoring remain to specify and validate.

## Confirmed arcade scoring feel

Massive, fast-rising points, bigger animations and special milestone callouts. Wrong input produces a giant flashing X and breaks combo while preserving correct progress. Recognise ordered sequences separately from unordered chord presses. Prompt-type frequency follows catalogue representation rather than a hardcoded shortcut/formula ratio.

## Round progression refinement

Keep prompt deadlines steady throughout the run; escalate challenge complexity rather than shrinking timers. Include occasional related-prompt runs with extra flawless-run flair. Randomise order each round. Pause both timers on focus loss with explicit countdown resume. No skip button.

## Formula anchoring correction from playtest

Show typed formula characters individually in the shared shortcut input location, while retaining formula text above the sheet. F4 is challenge-specific, not mandatory for every formula. Allow a brief success display with flair on affected sheet cells so effects are visible before advancing.

## User reference pass — spacing and arcade art direction

User says the prototype is looking great; requests more separation between left and right sides. Supplied Jet Set Radio, Tetris Effect, DDR and Wipeout screenshots as aesthetic influences. Preserve compact overall sightlines and current sheet-top-left/input-below/right-avatar arrangement. References guide original artwork: sharp outlined lettering, saturated lime/cyan/magenta/amber, angular street-arcade HUD, kinetic screen-wide callouts, layered luminous geometry/particles and energetic racing-game presentation. Keep input and sheet readable. These references do not add rhythm timing or multiplayer to scope.

## Sheet/input and persistence decisions

Prepared independent sheet scenarios accepted. Teach the displayed input path, selected as the best practical verified workflow for its Windows Excel context, not merely one valid route. User wants extensibility for later shortcuts: reusable gameplay engine with content-defined scenarios recommended. Do not save personal bests or result history now; defer until multiplayer architecture. Sound/effects preferences may be stored in browser; round score and summary stay in memory.

## Confirmed sheet boundary — visual illusion, keyboard correctness

The sheet shows authored visual changes tied to recognised keys. It need not execute spreadsheet operations or calculate formulas. Correctness checks concern keyboard input; verify by correctly playing the displayed paths, with real Windows input checks and workflow research. Visual review checks clarity/plausibility, not computational fidelity. Reusable engine means keyboard recognition, round rules and content-driven visual milestones, with no workbook/formula execution engine. This supersedes the earlier proposed automated sheet-result checks. Sheet/game boundaries ticket resolved; scoring defaults and spec readiness still remain. Personal bests/history stay deferred; only sound/effects preferences may persist.

## Spec handoff complete

Read spec.md for current build-ready scope (ready-for-agent). User approved staged build, wants existing research and keyboard evidence trusted broadly, and quick targeted checks rather than exhaustive repeat validation. Use small Windows mini-test sites with structured exports where user execution is faster. Graphics/effects should use suitable researched royalty-free assets plus procedural code; one music track and default sounds initially, all replaceable. User-selected Pixabay track 471277 downloaded to assets/audio/acid-breaks-471277.mp3 (263.904 seconds) with source JSON and license summary; no upload needed. Readiness ticket resolved; next is to-tickets, not more broad interview. No production implementation yet.

## Additional visual references

User supplied Liquid Shape Distortions and HYPERPOP vaporwave CSS references. Source/license review saved in research/trippy-visual-references.md and reflected in spec. Liquid WebGL shader is MIT adaptation candidate (retain notices); HYPERPOP theme is AGPL-3.0-or-later, so treat as aesthetic inspiration for original small CSS effects by default. Use organic background motion, success-reactive distortion and chromatic/holographic accents while keeping sheet/keys readable. Not yet integrated or performance-tested. No changes to gameplay/layout scope.
