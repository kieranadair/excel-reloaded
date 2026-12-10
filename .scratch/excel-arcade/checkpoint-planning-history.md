# Resume here — Excel arcade prototype

## Current phase and immediate next step

User invoked /ask-matt because context feels full. Recommend /compact at this prototype-revision boundary, staying in this workspace. This file is a checkpoint, not a finished spec or permission to build the full game. Resume by reading this file, map.md and issues/10-playable-input-prototype.md. Await feedback on latest playable revision; do not restart the interview or assume final acceptance. Then finish scoring/simulation decisions and hand off to /to-spec and /to-tickets.

## Goal and standing preferences

Browser-based hyper arcade Excel shortcut/formula muscle-memory game for finance power users. Windows keyboard. Edge is development baseline, Chrome validation before release. Solo first; no backend/accounts/database/leaderboards/multiplayer now. Music hypes play but never determines timing. DDR energy, 90s/00s electro-breaks racing-game influence, Tekken/Halo-style outrageous original callouts. Always show required input, highlight keys as entered.

## Latest playable asset — source of truth for current visuals

`prototype/play.html`: self-contained, inline CSS/JS, no package install. `prototype/index.html` is the older three-variant visual study, not the latest playable game. `prototype/play-before-sheet-left.html` is an old comparison.

LATEST arrangement supersedes original B: spreadsheet TOP LEFT, command/shortcut/formula characters BELOW it; score/streak/timer RIGHT TOP, avatar RIGHT BELOW. Compact centred play area, substantial vertical use. Viewport-wide flying celebration text. Drifting geometric canvas background with success/streak-reactive colour/rotation/expanding shapes. Reduced FX available. User says this revision looks great. Requested extra centre space and supplied Jet Set Radio / Tetris Effect / DDR / Wipeout screenshots; latest refinement adds 24–44px column gap, outlined lettering, angled HUD, bright edge fragments and drifting particle lights. Newest pass awaits review, then finish planning for spec.

Formula characters are separate keycaps in the SAME place as shortcut keys; each highlights individually. Growing formula remains above sheet. Keyboard cell/range selection updates formula and highlights. F4 must NOT be forced on AVERAGE/MIN/MAX: only use anchoring where it serves the challenge. Current formula path: type `=AVERAGE(`, Up from B6 to B5, Ctrl+Shift+Up to B2:B5, `)`, Enter. Later variants MIN/MAX. No F4 required there.

Success retains the completed sheet for 1.1 seconds with cell glow/sparkles so result is visible before advancing. This overrides earlier immediate-next-prompt behaviour for the playtest. Round clock continues, next prompt's own timer starts afterward. Duration/clock cost are tunable and not separately approved final balance.

## Gameplay decisions

90-second solo score attack. Live score accumulates throughout. At zero, unfinished prompt earns NO points; keep earned total. Per-prompt deadlines longer for longer tasks, do not shrink deadlines across round. Increase scenario complexity instead. Chords allow constituent press order to vary; ordered prompts require action order. Wrong input rejected, brief giant X, combo breaks, correct progress preserved, input stays live. Timeout breaks combo and advances. NO skip button. Focus loss pauses both timers; preserve logical progress, clear held keys; explicit countdown resume.

Equal weight per catalogue entry; extra fixtures don't increase frequency. Randomised order/no immediate repeats. Occasional related-prompt runs and extra clean-run flair are desired; exact grouping/frequency/numerics remain provisional. No fixed 4:1 shortcut/formula ratio. Massive points and escalating animation/callouts matter more than exact constants.

## Content and extensibility

Finance-heavy proposed 23 shortcut families in launch-catalogue-draft.md, expanded from practitioner Reddit input then verified as far as primary docs permit. Six confirmed formula functions: AVERAGE, MIN, MAX, SUMIF, COUNTIF, XLOOKUP. SUM via Alt+=; no duplicate INDEX/MATCH initially. User explicitly includes formulas in first release. Easy addition of more formulas is a requirement: content/actions/fixtures/score/time metadata separate from round engine. Do not assume all exact ribbon paths have been verified.

## Evidence and known limits

User supplied Windows Edge JSON: research/windows-edge-input-check.json. All 12 first-pass shortcuts human-marked clean, event sequences complete, both Alt ribbon paths work in a normal tab on that setup. research/windows-edge-first-pass.md has scope/limits. Browser/layout/full catalogue repeat validation remains open in issue 09. Windows build/layout field was empty. Do not equate Linux synthetic/headless checks with Windows certification.

Current playable prototype has ONLY three prompt families: percentage/currency chord, AutoFit ribbon path, AVERAGE/MIN/MAX formula construction. Includes timers, live score, basic multipliers, error recovery, success hold, pause/resume, synth loop, motion setting. No full catalogue, themed runs, polished assets or persistence. AutoFit/input-path Excel fidelity still needs actual comparison. Main logic is DOM-free Round module in one script; UI another script; decorative canvas separate script. Throwaway code, not production architecture.

Start button bug was fixed: render loop recreated button every 40ms. Overlay now caches content so normal-duration Start/Resume/Replay clicks work. Retain fix.

Recent Chromium checks: all prompt types complete, wrong ribbon key preserves steps, reversed chord press order works, formulas without F4 complete with correct relative reference, success hold/pause transition works, no partial score at round end, no JS errors, no horizontal overflow at 960/390px. Latest screenshot: prototype/screenshots/08-arcade-reference-pass.png. Screenshot briefly paused the celebration animation at a representative frame; no image editing. Actual user-feel verdict still pending.

## Files and map status

map.md indexes decision tickets. 01/02 research, 03 content, 04 earlier visual choice, 08 first feasibility gate resolved. 05 scoring claimed (mostly agreed, constants/run details provisional); 06 simulation boundaries open; 07 spec readiness open; 09 full release input validation open; 10 playable experiment claimed and awaiting user feedback. Do not mark 10 resolved based only on automation.

GLOSSARY.md includes Command, Shortcut, Round, Sheet simulation, Prompt, Chord, Ordered prompt. docs/agents configures local Markdown tracker.

## Run and preview

`python -m http.server 3000 --bind 0.0.0.0 --directory .scratch/excel-arcade/prototype`

Preview `/play.html` is latest. Server sessions often stop between turns: check/restart if unavailable. Sandbox may require escalated server/network commands. Check cloud environment status before giving fresh preview links. Last configured origin: https://790c20c046988191b2562d3d0164eda4--3000--preview.chatgpt.site/ . No Git repo/remote exists; preserve assets locally, don't invent branches or pushes.

## Next phase guardrails

Do not continue expanding the prototype indefinitely. Get latest layout/input/feel verdict; settle the remaining consequential input/simulation decisions and use provisional numeric tuning where appropriate. Then consolidate with /to-spec before implementation tickets. Preserve user corrections over obsolete early notes, especially F4 use, current sheet-top-left layout, full-screen flair, steady deadlines and no skip.

## Latest reference refinement

 the prototype is looking great; requests more separation between left and right sides. Supplied Jet Set Radio, Tetris Effect, DDR and Wipeout screenshots as aesthetic influences. Preserve compact overall sightlines and current sheet-top-left/input-below/right-avatar arrangement. References guide original artwork: sharp outlined lettering, saturated lime/cyan/magenta/amber, angular street-arcade HUD, kinetic screen-wide callouts, layered luminous geometry/particles and energetic racing-game presentation. Keep input and sheet readable. These references do not add rhythm timing or multiplayer to scope.

Playable refinement adds a responsive 24–44px column gap (44px observed at 1440px viewport), angled score panel, heavy outlined score/callout typography, coloured edge fragments and drifting lights alongside existing success-reactive geometry. Narrow layout retains one column with vertical gaps. Preserves keyboard mechanics and reduced-FX behaviour. Prior version saved as `prototype/play-before-arcade-reference.html`. Capture: `prototype/screenshots/08-arcade-reference-pass.png`.

Chromium check: Start click works, keyboard builds `=AVERAGE(B2:B5)` and reaches success with points, no JavaScript errors, no horizontal overflow at 1440/960/390px. Corrected a legacy CSS grid-row override that made the bottom status strip unnecessarily tall. User accepted previous revision broadly; newest spacing/art pass remains available for review. Exact production avatar/art/audio remain future work, not established by this throwaway prototype.


## Current planning session — sheet and game boundaries

User invoked wayfinder. Claimed Choose the sheet simulation and game boundaries. User accepted prepared scenarios and displayed paths, with requirement to verify the best practical Excel workflow. Wants engine extensibility for later shortcuts; recommended content-defined scenarios over reusable gameplay engine. Rejected saved personal bests/history for now (defer until multiplayer architecture); sound/effects preferences may persist in browser. Current round and results stay in memory. Proposed engine-level scenario checks plus focused browser checks and real Windows fidelity/input release gate await user response. Ticket remains claimed, not yet resolved. See its latest sections for details.

## Confirmed sheet boundary — visual illusion, keyboard correctness

The sheet shows authored visual changes tied to recognised keys. It need not execute spreadsheet operations or calculate formulas. Correctness checks concern keyboard input; verify by correctly playing the displayed paths, with real Windows input checks and workflow research. Visual review checks clarity/plausibility, not computational fidelity. Reusable engine means keyboard recognition, round rules and content-driven visual milestones, with no workbook/formula execution engine. This supersedes the earlier proposed automated sheet-result checks. Sheet/game boundaries ticket resolved; scoring defaults and spec readiness still remain. Personal bests/history stay deferred; only sound/effects preferences may persist.

## Scoring decision resolved

User approved all final scoring proposals. See issues/05-score-and-round-rules.md Answer: bases 10k/25k/60k, deadlines 5/10/30s, speed up to +100%, multipliers 2x/3x/4x at 5/10/20 clean completions. Themed runs 2–3 distinct entries from unused bag, 25% eligible chance, five ordinary prompts between runs, flawless bonus combined bases. Success hold 1.1s consumes round time; input ignored; next prompt gets full allowance. Configurable starting balance. Scoring and sheet boundaries resolved. Next: spec readiness decision; latest prototype feedback broadly positive, exact full-catalogue Windows verification remains release work. No final spec yet.

## Spec readiness underway

Claimed Confirm readiness for the build-ready spec. Proposed build stages and explicit release gates saved in its ticket. Await user confirmation of launch target (23 finance shortcut families + six approved formulas), original/licensed art/audio direction and staged handoff to spec. No implementation or final spec published. Support versions/layouts must be documented by Windows validation; not assumed certified.

## Spec handoff complete

Read spec.md for current build-ready scope (ready-for-agent). User approved staged build, wants existing research and keyboard evidence trusted broadly, and quick targeted checks rather than exhaustive repeat validation. Use small Windows mini-test sites with structured exports where user execution is faster. Graphics/effects should use suitable researched royalty-free assets plus procedural code; one music track and default sounds initially, all replaceable. User-selected Pixabay track 471277 downloaded to assets/audio/acid-breaks-471277.mp3 (263.904 seconds) with source JSON and license summary; no upload needed. Readiness ticket resolved; next is to-tickets, not more broad interview. No production implementation yet.

## Additional visual references

User supplied Liquid Shape Distortions and HYPERPOP vaporwave CSS references. Source/license review saved in research/trippy-visual-references.md and reflected in spec. Liquid WebGL shader is MIT adaptation candidate (retain notices); HYPERPOP theme is AGPL-3.0-or-later, so treat as aesthetic inspiration for original small CSS effects by default. Use organic background motion, success-reactive distortion and chromatic/holographic accents while keeping sheet/keys readable. Not yet integrated or performance-tested. No changes to gameplay/layout scope.

## Additional rave feel links

User supplied oldskoolrave Reddit thread 1oziuaa and YouTube 0MjNsNW8DvM as feel inspiration. Both saved in research/trippy-visual-references.md and referenced in spec. Retrieval returned 403 (YouTube tunnel denial); content not viewed, do not invent descriptions. Selected Pixabay track remains unchanged.

## Explicit /to-spec consolidation

User invoked /to-spec after adding visual/feel links. Reviewed and consolidated spec.md with latest decisions and source links; status remains ready-for-agent. Clarified rounding of full score award, contextual F4 reference cycling and input/time primary verification boundary. Testing expectations were already settled in live exchange; no new interview needed. Next step: /to-tickets against spec.md.

## Jesus On E's feel reference

User supplied Exotica Jesus On E's page to clarify raver/ProTracker visual feel. Page and plain-text view return browser-verification interstitial; content not inspected. Saved in research/trippy-visual-references.md and spec. Demoscene/rave energy is user intent; palette cycles/plasma/tunnels/kaleidoscopes are possible design interpretations, not observed scene claims. No demo assets or rights adopted; soundtrack unchanged.

## User upload Jesus_On_Es.lha

Preserved and safely extracted in research/jesus-on-es; inventory and README saved. It contains 16 ProTracker MOD music modules only, not visual demo/video/images. M.K. headers confirmed; ffprobe recognises first module. No playback/listening performed. Need video/visual-demo package to inspect visuals directly; keep current soundtrack unchanged.

## Demo screenshots now visually inspected

User supplied four monitor photographs, inspected directly in chat. Concrete cues: blue curved trails/overlapping forms with red-white highlights; red-white wireframe fan; shaded polygons tiled on acid yellow; neon raster-band columns. Details and proposed independent procedural adaptations saved in research/trippy-visual-references.md and spec. These supersede the lack of visual evidence for these specific looks, but video motion/timing remain unseen. Aim for bold limited palettes/pixel edges/repeated geometry and interchangeable scenes, with readable keys/sheet. No new prototype work or soundtrack change. Next: to-tickets.

## Portability/GitHub requirement

User asked to confirm prototype preservation and coding approach before approving ticket breakdown. Verified prototype/play.html, screenshot08, checkpoint and spec on disk. Git rev-parse reports no usable repository; no remote configured. User intends GitHub storage and public website hosting. Spec now requires reproducible conventional repo/static build, no Cloud/workspace runtime dependency, root/subdirectory asset support and preservation of prototype references. Proposed stack for review: TypeScript + Vite + React interface, CSS/SVG sheet/HUD, Canvas/WebGL effects, independent input/round logic. Not yet user-approved/implemented. Ticket breakdown remains proposed, not published.

## Tickets published after user approval

User approved stack/portability and nine-ticket breakdown. Approved architecture saved in architecture.md and spec changed from proposed to approved stack. Individual implementation tickets 11–19 published under issues/, all ready-for-agent, numbered after existing decisions to avoid overwrites. implementation-index.md links each and its blockers. Start at 11 Play a complete round with chords; no implementation started, no GitHub push/deployment performed. Existing decision parent/map issues left unchanged. Portability setup in first slice; root/subdirectory static-output checks in final slice.
