# Playtest chords, ribbon sequences and formula reference selection

Type: prototype
Status: claimed
Blocked by: None

## Question

Does the chosen arcade composition feel natural and exciting when real keyboard input drives a chord, a ribbon sequence and formula construction with keyboard range selection/F4? Does preserving correct progress while breaking combo make recovery understandable?

## Asset

[Self-contained playable prototype](../prototype/play.html). Open locally as a file or serve the prototype directory on port 3000. It preserves the visual-study index and input-check tool.

Three catalogue families, shuffled with equal weight: percentage/currency chord, AutoFit ribbon sequence, and AVERAGE/MIN/MAX with Up, Ctrl+Shift+Up and F4 reference-type cycling. Later formula variant requires two F4 presses. Formula construction is a bounded staged path, not a general spreadsheet editor. AutoFit mapping and exact formula-selection semantics still require comparison with Windows Excel; Linux browser tests do not establish Edge compatibility.

The prototype includes a real 90-second clock, individual deadlines, live score, streak multipliers, rejected wrong input with progress retained, giant X, completion effects, optional generated synth loop, reduced FX, pause/focus-loss handling and countdown resume. Points/deadlines use proposed tuning defaults. Themed runs, full catalogue, production audio/art and durable scores are outside this focused experiment.

## Verification

Exercised all three prompt types in installed headless Chromium: wrong ribbon letter preserved step; complete ribbon, formula and chord awarded points; keyboard-selected formula produced `=AVERAGE($B$2:$B$5)`; pause froze the round timer; zero round time entered final state. No JavaScript errors observed. Formula screenshot captured beside the asset. This is functional tooling evidence, not a human verdict on feel.

Awaiting user's Windows Edge playtest. Do not mark the design question resolved from automation.

## Start button repair

User reported Start Round did nothing. Reproduced with a 150ms mouse click: the button was disconnected by the 40ms render loop between pointer down/up, leaving phase ready. Overlay comparison incorrectly compared innerHTML including its wrapper against content without that wrapper. Changed rendering to cache the content string and replace DOM only when that content changes, preserving stable buttons. Verified normal-duration Start, Resume and Replay clicks after repair.

## Formula playtest revision — focus, anchoring and visible results

User requests formula characters in the same input area as shortcuts, highlighted individually, retaining the growing formula above the sheet. Do not require F4 for every formula: ordinary AVERAGE/MIN/MAX ranges remain relative. Reserve anchoring for challenges where fixed references serve a purpose (e.g. copied formulas, fixed lookup/assumption references).

User requests time to see success and flair on the changed sheet cells. Prototype now retains completed sheet state for 1.1 seconds, with delayed cell glow/sparkles; no input penalties or next-prompt timeout during this display. Round clock continues, next prompt gets its full own deadline afterward. This supersedes immediate transition for this playtest; duration/clock cost remain tunable.

Verified in Chromium: individual typed characters marked complete, =AVERAGE(B2:B5) constructed through keyboard selection, no F4 in its prompt, Enter reaches success hold with affected result cell highlighted, pause preserves success state, and next prompt starts after the hold. No JavaScript errors.

## Sheet-left layout experiment

User requests sheet on the left, avatar and scoring on the right, freeing space above the character for score flares. Revised playable layout keeps command/keys above the left sheet; moves score/streak/timer into the right header; places large completion points and callout above the lower-right avatar. Prior playable arrangement retained in `play-before-sheet-left.html` for comparison. Awaiting feedback; this is a new experiment, not yet an accepted replacement for the earlier visual direction.

## Rave-background and screen-wide celebration experiment

User requests sheet above instructions on the left, screen-wide SUPER MOVE-style callouts, and trippy floating geometric background reacting to successful combos. Updated playtest layout, viewport-wide animated callout, and procedural canvas geometry with success/streak-reactive rotation, scale, colour and expanding polygon pulses. Reduced FX removes motion in the background and replaces flying text with a static smaller callout. Retains sheet-cell success hold and keyboard formula feedback. Awaiting human feedback.

## User reference pass — spacing and arcade art direction

User says the prototype is looking great; requests more separation between left and right sides. Supplied Jet Set Radio, Tetris Effect, DDR and Wipeout screenshots as aesthetic influences. Preserve compact overall sightlines and current sheet-top-left/input-below/right-avatar arrangement. References guide original artwork: sharp outlined lettering, saturated lime/cyan/magenta/amber, angular street-arcade HUD, kinetic screen-wide callouts, layered luminous geometry/particles and energetic racing-game presentation. Keep input and sheet readable. These references do not add rhythm timing or multiplayer to scope.

Playable refinement adds a responsive 24–44px column gap (44px observed at 1440px viewport), angled score panel, heavy outlined score/callout typography, coloured edge fragments and drifting lights alongside existing success-reactive geometry. Narrow layout retains one column with vertical gaps. Preserves keyboard mechanics and reduced-FX behaviour. Prior version saved as `prototype/play-before-arcade-reference.html`. Capture: `prototype/screenshots/08-arcade-reference-pass.png`.

Chromium check: Start click works, keyboard builds `=AVERAGE(B2:B5)` and reaches success with points, no JavaScript errors, no horizontal overflow at 1440/960/390px. Corrected a legacy CSS grid-row override that made the bottom status strip unnecessarily tall. User accepted previous revision broadly; newest spacing/art pass remains available for review. Exact production avatar/art/audio remain future work, not established by this throwaway prototype.
