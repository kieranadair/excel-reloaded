# Resume here — Excel arcade

Updated 2026-12-10 after implementing, reviewing and publishing ticket 13. Read this before continuing.

## Resume instructions

Planning and all nine implementation tickets are approved. Tickets 11–13 plus the public-playtest follow-ups are implemented, reviewed and published. **B · Split deck is the user-selected default:** “B definitely feels the best.” Do not restart layout exploration or planning. The next sequential implementation slice is **ticket 14, expand the finance shortcut catalogue**, when asked. Other independently unblocked slices are 15, 17 and 18. Do not silently implement the whole graph.

**Canonical application checkout:** `/workspace/excel-reloaded`, origin `https://github.com/kieranadair/excel-reloaded`, branch `main`. The `/workspace` root itself has no usable Git repository. Work in the canonical checkout. Ticket 13 code commits are `e5ba941` and stacked-layout fix `321edbf`; inspect Git for subsequent verification/checkpoint records and current state. The working tree was clean and tracking origin/main before this update.

**Live public preview:** https://excel-reloaded-arcade-preview.kieran-adair324288.chatgpt.site . User explicitly approved public hosting after Cloud portal access failures. It is Sites version 5, successfully published. Reuse this Site, never create a duplicate. IDs, source commit and hosting snapshot are in `public-preview.json`.

Read next, in order:
1. This checkpoint.
2. `architecture.md`, `spec.md`, `implementation-index.md`.
3. `layout-review.json` for the chosen layout and callout correction.
4. The next requested individual ticket, normally `issues/14-expand-finance-shortcuts.md`.
5. Actual `src/App.tsx`, `src/styles.css`, `src/game/` and the latest screenshots under `implementation/layouts/`.

The original `/workspace/.scratch/excel-arcade/CHECKPOINT.md` is a synchronized entry point. Its other files are historical copies; the canonical checkout owns future work. Earlier spec/decision statements that production has not started or no public deployment exists are historical and superseded here.

## User rules and approved scope

User requires **self-explanatory code and strictly no new Markdown in application code**. Existing Markdown tracker/spec/reference material is preserved and updated; new application command documentation is `DEVELOPMENT.txt`, verification/deployment records are JSON. The user explicitly asked that coding subagents follow this rule. Coding delegation was authorized in the implement request; pass the rule to every coding subagent. Do not spawn unrelated agents automatically. Previous coding/review agents have finished.

Portable public browser game for Windows-keyboard Excel power users, especially finance. Solo first, 90-second score attack. Always show the command and required inputs, lighting accepted keys/characters. Music is hype, **not rhythm timing**. No Mac/touch focus. No backend, accounts, database, leaderboard, multiplayer, saved personal bests or history. Scores and summaries stay in memory; persist sound/effects preferences only.

**The sheet is a scripted visual illusion, not Excel.** Input events determine correctness. Author selections, growing formula, preset cell results/formats/width/trace changes as visual cues. Do not build a workbook, evaluator/parser, dependency graph or calculated-sheet tests. Reusable engine means keyboard recognition, challenge progression, timers/scoring and content/visual milestones. More challenges should mostly be data additions, with reusable input step types when genuinely needed.

## Current production game and chosen visual direction

TypeScript + Vite + React, CSS/SVG foreground, procedural SVG background; no server required. `src/game/round.ts` is independent of React. Public API: `createRound(options?)`, `roundReducer(state,event)`; events start/tick(elapsedMs)/keyDown(code,repeat)/keyUp(code)/pause/resume. Types and content are separate. UI synchronizes performance time before input/pause, not just animation frames. Five equally weighted production entries: Percentage, Currency, Number formatting, keyboard-built AVERAGE and AutoFit Column Width (Alt → H → O → I). AutoFit uses 25,000 base / 10s; two authored sheet fixtures are selected after entry sampling. Ordered hints mark accepted/current steps in place, and content-owned milestones/tool metadata drive the ribbon. Incorrect input preserves accepted steps, repeats do not advance, held Alt carry-over is accepted, stale/extra held keys block progress until released. Repeated letters require distinct presses. AVERAGE uses 60,000/30s and reusable character/single-key/ordered-chord steps. Pass `key` and `isComposing` with keyDown events; character matching uses the actual key, case-insensitively for letters. Shift prepares characters without advancing; range chords accept any constituent order. A test-only MIN fixture confirms reuse, but no other formula is in the production catalogue yet. Authored sheet frames grow =AVERAGE( character by character, show Up B6→B5, Ctrl+Shift+Up→B2:B5, ), then reveal preset25% in B6 on Enter. No F4. `previousStepHeldCodes` separates legitimate key rollover from stale external input. The user reports the ribbon function works well in their setup. Stable Start/Resume/Replay DOM.

**B · Split deck:** spreadsheet on the left, instructions/keycaps directly to its right beside the result column; compact score/time/avatar sidebar at the far right. The workbook Home ribbon illustrates Font/Number tools for chords and ordered KeyTips/Format/AutoFit milestones for AutoFit. Its selected column widens and preset values are revealed on completion. No spreadsheet execution semantics determine correctness. Avatar remains a placeholder. User chose B after trying A Focus stack and C Sheet dock; alternatives remain available via comparison buttons/query selection as reference. Default without a layout query is `split`.

Changing layouts pauses and preserves the current prompt/progress. Ready/paused/countdown controls sit in the peripheral sidebar, keeping the workbook visible. At ≤600px a compact header control keeps the workbook unobscured; results still use an overlay. Reduced FX stays supported. No layout/history persistence.

**Large word callouts are reserved for earned streak milestones, never ordinary success.** Current configurable thresholds: 5 HOT STREAK!, 10 MODEL MAYHEM!, 20 KEYBOARD OVERDRIVE!, 30 UNSTOPPABLE!, 50 EXCEL LEGEND!. They fire once per completion, expire around 1s and do not replay on resume. Ordinary success retains small point gain, avatar reaction and cell glow/sparks. Keep the over-the-top arcade energy for peaks. Jet Set Radio/Tetris Effect/DDR/Wipeout and demoscene/rave references remain relevant.

## Input, timing, scoring and content decisions

Chords require keys held together in any constituent order. Ordered prompts follow the displayed researched efficient path. Reject wrong keys, giant X, reset clean streak, preserve accepted progress and keep input live. Extra wrong held key prevents completion until released; valid fresh chord may complete on release. Ignore auto-repeat and block stale held keys across prompts. No Skip.

Blur/manual pause freezes round and prompt timers, preserves logical progress/success phase and clears physical tracking. Explicit resume has a 3s countdown. Successful sheet stays visible **1.1s**, input ignored, **round clock continues**; next prompt gets its full own deadline. Same timing/scoring with reduced FX. At zero, stop input and give no unfinished prompt/run credit.

Starting configurable bases/deadlines: chord 10,000/5s; ribbon/multi-step 25,000/10s; formula 60,000/30s, with overrides for longer content. Award rounded base × (1 + clamped remaining-time fraction) × multiplier. New multiplier applies on threshold completion: 2x at5 clean, 3x at10, 4x at20. Recovered prompt earns reset-multiplier points, not clean streak; next clean starts at1.

Later content: equal shuffled-bag weight per independently taught entry, no immediate repeats; fixture/directional/difficulty variants do not add weight. Complexity increases around30/60s without shrinking the same scenario deadline. Themed 2–3 distinct compatible unused-bag entries: 25% eligible chance, ≥5 ordinary prompts between runs; no suitable entries means no run. Flawless bonus combined bases, unmultiplied; mistake/timeout forfeits bonus only, unfinished run no bonus. These expansion features are NOT yet production implemented.

Target researched 23 finance shortcut families plus six typed functions: AVERAGE, MIN, MAX, SUMIF, COUNTIF, XLOOKUP. SUM via AutoSum, no duplicate INDEX/MATCH or broad formula expansion. Formula characters belong in the same hint area as shortcut keys; growing text also above sheet. Select references/ranges by keyboard, not typed addresses. F4 only where useful, correctly cycle absolute/mixed/relative; never force ordinary AVERAGE/MIN/MAX anchoring. Representative path: =AVERAGE(, Up B6→B5, Ctrl+Shift+Up→B2:B5, ), Enter.

## Preserved prototype and assets

`prototype/play.html` is the old playable primary-source experiment, not production. `prototype/index.html` is an older visual study. Preserve all originals/backups. `prototype/screenshots/08-arcade-reference-pass.png` is the original reference. That prototype's sheet-top-left/keys-below composition is historical: **B now supersedes its layout**, while mechanics/arcade feel remain references. It has chord/ribbon/AVERAGE-MIN-MAX experiments beyond current production. Old unused F4 scaffolding is not a requirement.

Ticket 13 captures: `implementation/formula-range.png`, `implementation/formula-success.png`; verification/reviews: `implementation-13.json`. Ticket 12 capture: `implementation/ribbon-success.png`; verification/reviews: `implementation-12.json`; exact-path corroboration: `research/autofit-verification.json`. Latest layout captures: `implementation/layouts/{focus,split,dock}-{1440,960}.png`. Original prototype/screenshot SHA256s are in `implementation-11.json` and remain unchanged. Both independent ticket 12 and 13 review axes have no remaining actionable findings. Final formula checks found stacked-layout A could exceed900px; `321edbf` reduces formula table spacing in A/C only, B unchanged. The expanded formula browser check now sweeps all three layouts at1440/960/390 and confirms desktop sheet/keys visible together. Prior AutoFit primary-source wording conflict is preserved; Microsoft confirms the menu route and Ablebits independently confirms exact KeyTips, as recorded in the verification JSON. No fresh native Windows execution claimed. Historical planning is in `checkpoint-planning-history.md`; previous longer implementation checkpoint is `checkpoint-before-b-layout.txt`.

Downloaded soundtrack: `assets/audio/acid-breaks-471277.mp3`, user-selected Pixabay Acid Breaks, 8,444,928 bytes, 263.904s. Provenance JSON/license summary/README saved; not wired into production yet. One track/default suitably licensed sounds initially; assets remain replaceable.

`research/trippy-visual-references.md`: Liquid Shape Distortions is MIT (notice saved), possible rendering adaptation without editor/export/analytics. HYPERPOP theme is AGPL-3.0-or-later: independent CSS inspiration by default. Blocked Reddit/YouTube/Exotica pages were not watched/read; don't claim otherwise. Four user stills were viewed: blue curved trails on black; red-white wireframe fan; tiled shaded polygons on acid yellow; neon raster-band columns. Candidate motion is inferred from stills. Preserve pixel edges, saturated limited palettes/black space and readable foreground.

User-uploaded Jesus_On_Es.lha contains16 MOD music files only, no visual demo. Archive/extracted modules remain locally in research/jesus-on-es, excluded from Git because no reuse license recorded; inventory/notes tracked. Do not substitute that music for the selected soundtrack.

## Checks and ticket graph

Passed:25 focused input/time gameplay tests (including ordered paths, recovery, repeated letters, modifier/pause behavior and mixed bag/fixture sampling); targeted ribbon and formula browser checks; complete Chromium round flow; layout browser checks at1440/960/390, desktop keys+sheet visible together, same prompt across switches, milestone5/10/20 vs ordinary successes, no resume replay, recovered prompt no milestone, unobscured workbook after pause. Default B verified. Typecheck/build pass. Original static build also checked under `/excel-reloaded/`. Standards/spec reviews have no remaining actionable findings; narrow-overlay and typed ribbon-format mapping findings were fixed.

Commands from canonical checkout: `npm ci`, `npm run dev -- --port 3000`, `npm run typecheck`, `npm test`, `npm run build`, `npm run preview -- --port 3000 --strictPort`, `npm run test:browser`, `npm run test:layouts`, `npm run test:ribbon`, `npm run test:formula`. Browser scripts need a serving app; APP_URL overrides localhost3000, CHROMIUM_EXECUTABLE selects browser, default `/usr/bin/chromium`. Dependencies installed and lockfile committed. Default relative deployment base; `npm run build -- --base=/prefix/` supported. No runtime workspace/attachment/Cloud URL dependencies.

Trust the user's prior successful12-trial Windows Edge input export broadly (`research/windows-edge-input-check.json`, first-pass readout). Linux Chromium is not native Windows certification. User wants cheap representative checks and short structured native mini-tests only for genuine gaps; no exhaustive recertification or Excel execution tests.

Tickets11–19 are individual approved files; don't republish/renumber. 11–13 implemented/ready-for-human, remaining ready-for-agent. Dependencies:12→11;13→11;14→12,13;15→13;16→14,15;17→11;18→11;19→14,15,16,17,18. Callout cadence has a follow-up implementation, but full17 avatar/audio is NOT done. Read installed implement skill before the next implementation task: `/home/agent/.codex/plugins/cache/mattpocock/mattpocock-skills/1.3.2/skills/engineering/implement/SKILL.md`.

## Hosting operations after compaction

Read Sites skill before publishing. Existing public Site ID is in public-preview.json. Hosting snapshot checkout `/workspace/sites/excel-reloaded-preview` is separate from canonical GitHub source. Copy updated source/build into it, preserving `.openai/hosting.json`; replace generated dist rather than accumulating old assets. Commit/push to its existing Site remote, save matching archive-backed version, deploy to existing public audience. Do not replace the GitHub origin or add host dependence to game code.

Sites helper scripts were unavailable in this environment. Existing `/tmp/push-excel-preview.py` safely accepts a newly issued Site credential as hidden stdin JSON (TTY), uses the temporary authorization header in subprocess memory, pushes and prints the full source SHA. It contains no secret. Never put credential values in files, shell arguments, logs or source. For updates get a fresh native write credential for the SAME Site, then use matching source commit/archive in native save/deploy tools. Read back native success; don't redeploy an already successful attempt. Build archive contains `.openai/hosting.json` plus dist only. Secrets were not retained in repository/files.

The public base URL loaded anonymously with HTML/JS/CSS200. Raw automated requests with a layout query sometimes hit Cloudflare1010 while the base URL works; do not confuse that with Site account permissions. Share the base URL and use the in-app comparison buttons. Local query behavior is tested.

Cloud portal URL on port3000 is NOT the user's review route: after fixing Vite Host rejection, it still denied the user's account. Public Sites resolved that. For local proxy QA only, set __VITE_ADDITIONAL_SERVER_ALLOWED_HOSTS to the exact current portal hostname before starting Vite; don't allow every host or hardcode Cloud origins. No server should be assumed alive across turns. Environment ID: ccarenv_b64_Y2NhcmVudl83OTBjMjBjMDQ2OTg4MTkxYjI1NjJkM2QwMTY0ZWRhNA; wait if starting. Shell networking/browser launch may require normal sandbox escalation. No need to open browser unless requested.
