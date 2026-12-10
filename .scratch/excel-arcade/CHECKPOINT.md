# Resume here — Excel arcade build

Updated 2026-12-10 after ticket 11, public hosting and first-playtest layout/callout follow-up.

## Current phase and next step

Ticket 11 and its first-playtest layout/callout follow-up are implemented and verified. Tickets 12–19 are not implemented. The user chose B · Split deck after comparing the layouts; B is the default. Await the next requested task rather than automatically advancing tickets. The canonical application checkout is now /workspace/excel-reloaded, origin https://github.com/kieranadair/excel-reloaded. Existing /workspace/.scratch/excel-arcade planning files remain preserved, with a matching reference copy in the checkout. Work from the checkout for future implementation.

Read architecture.md, spec.md and implementation-index.md in the checkout, then the next requested ticket. The approved spec remains the requirements source; its historical statements that implementation has not started refer to planning time. Ticket 11 has a portable React/TypeScript/Vite application, independent chord engine, 13 focused gameplay tests and a scripted browser check. See implementation-11.json for evidence and DEVELOPMENT.txt at the checkout root for commands. No new Markdown was authored in application source; code is self-explanatory. Existing tracker/reference Markdown is preserved.

Next unblocked slices: 12 ribbon sequences, 13 keyboard formulas, 17 avatar/audio, 18 backgrounds. Do not silently implement all remaining tickets. The public Sites preview is live; see public-preview.json. No multiplayer/storage architecture exists. The Cloud portal preview denied user access and should not be offered as the main playtest link.

Preserve prototype/play.html and prototype/screenshots/08-arcade-reference-pass.png as primary-source behaviour/visual references. Their original hashes are recorded in implementation-11.json and unchanged. The production app does not overwrite the prototype. Ticket 11 contains three representative formatting chords and a placeholder avatar; full content, formulas, audio and advanced effects remain later tickets.

User provided GitHub repository during implementation, and access was confirmed as empty/writable before cloning. Repository commit/push outcome should be checked using Git and the remote before claiming it saved. User-uploaded Jesus On E's music archive/modules remain local reference material, excluded from source publication because no reuse license is recorded; inventory and research notes are preserved.

## Product and corrections that must survive

Browser game for finance Excel power users on Windows keyboards. Solo 90-second score attack. Always show command and required inputs; highlight accepted keys/individual formula characters. DDR/Tekken/Halo-scale excitement with original arcade callouts, huge rising points and racing-game/electro-breaks music energy. Music is hype, not rhythm timing.

SHEET IS SCRIPTED VISUAL ILLUSION, NOT EXCEL. Correctness checks keys only. Selections, formula text, preset results and changed cells are authored visual milestones. Do not implement workbook/formula evaluation or calculated-sheet tests. Reusable engine means input recognition, challenge/round progression, timing, scoring, and configurable content/visual cues. More shortcuts/formulas should mostly be content additions; new input patterns may add reusable step types.

Ordered prompts follow displayed path; choose the best practical researched Windows Excel workflow for scenario, not just any valid route. Chords accept any constituent press order. Wrong input rejected, giant X, breaks clean streak, preserves accepted progress; input stays live. Timeout breaks streak and advances. Ignore auto-repeat/stale held modifiers. No Skip.

Blur/manual pause freezes timers, retains progress and clears physical key tracking. Explicit resume with three-second countdown. On successful prompt, keep changed sheet visible for 1.1s with delayed cell flair; ignore input during hold, round clock continues, next prompt gets full own deadline. Full/reduced FX same scoring/time. At round zero, no unfinished-prompt or unfinished-run credit; earned points remain.

No accounts/backend/database/leaderboards/multiplayer now. NO SAVED PERSONAL BESTS/HISTORY. Current/final round in memory, reload discards it. Persist sound/effects preferences only. Durable scores await later multiplayer architecture.

## Approved scoring/content

Starting bases/deadlines: quick chord 10,000/5s, ribbon/multi-step 25,000/10s, formula 60,000/30s; longer content may override. Award round(base × (1 + remaining-time fraction) × multiplier), fraction clamped 0–1. Clean streak: 2x at 5, 3x at 10, 4x at 20; threshold completion uses new multiplier. Recovered prompt earns reset-multiplier points but is not clean.

Equal shuffled-bag weight per independently taught catalogue entry; fixtures/directions/difficulty variants do not add weight. Avoid immediate repeats. Complexity grows near 30/60 seconds, not shorter deadlines. Occasional 2–3 related distinct prompts reordered from unused bag: 25% eligible chance, at least five ordinary prompts between runs. No suitable entries means no run. Flawless bonus combined bases, unmultiplied; mistake/timeout forfeits bonus only. Numeric balance remains configurable.

Target researched 23 shortcut families and six typed formula functions AVERAGE, MIN, MAX, SUMIF, COUNTIF, XLOOKUP. SUM via AutoSum, no duplicate INDEX/MATCH or broad extra functions. Reference selection is keyboard-driven, not manually typed addresses. Formula chars in SAME hint area as shortcuts; growing formula also above sheet. F4 only where useful; cycle absolute/mixed/relative, do not force anchoring in ordinary AVERAGE/MIN/MAX. Representative prototype path: =AVERAGE( then Up from B6 to B5, Ctrl+Shift+Up ->B2:B5, ), Enter.

## Approved architecture and portability

TypeScript + Vite, React interface, CSS/SVG foreground, Canvas/WebGL effects where useful. Input/round engine independent of React/effects. Content metadata and replaceable asset/preset configuration. Build conventional repository with lockfile and documented install/dev/test/build commands; static production output, root/configured-subdirectory hosting support. No Cloud URLs, attachment paths or absolute workspace paths in shipped app. Public host remains selectable (GitHub Pages/Cloudflare/Netlify etc). GitHub source destination is kieranadair/excel-reloaded (supplied 2026-12-10). Preserve prototype/screenshots/decisions/asset provenance for GitHub handoff. Check the canonical checkout for current commit/push state. A public Sites preview was approved and published; deployment details are in public-preview.json. The original /workspace root has no usable repository; the canonical checkout is /workspace/excel-reloaded.

## Current production layout comparison

First public-playtest feedback requests less eye movement among keys, instructions, ribbon and sheet, plus rare milestone word callouts instead of a blast on every success. Compare three playable compact options (A Focus stack, B Split deck, C Sheet dock). The user subsequently selected B · Split deck as the default. All three are playable with visible comparison buttons; query links ?layout=focus, ?layout=split, ?layout=dock select them directly. See layout-review.json for exact arrangements and passing verification; screenshots are in implementation/layouts/. Final layout choice: B · Split deck, selected by the user ("B definitely feels the best"). Sheet left; keys/instructions beside the result column; score/avatar peripheral. This follow-up does not implement tickets 12–19 or alter keyboard/scoring/round logic. The Home ribbon is illustrative only. Starting major callout milestones are 5/10/20/30/50 clean completions, adjustable; ordinary success retains small points and cell/avatar feedback. Preserve the original prototype as historical reference.

## Current prototype — do not regress

prototype/play.html is latest playable self-contained prototype (~43KB). prototype/index.html is OLD three-variant visual study, not current game. Backups play-before-sheet-left.html and play-before-arcade-reference.html preserve earlier states.

LATEST accepted direction: sheet TOP LEFT, command/keys BELOW; score/streak/timer TOP RIGHT, avatar BELOW. Compact centred arena ~1200px maximum with tall vertical use and 24–44px centre gap. Full viewport flying callouts. Reactive floating geometry/particles, solid edge fragments, angular score panel, heavy outlined numbers. Old ghost spreadsheet behind avatar now hidden. Reduced FX supported. User says prototype looks great. Screenshot08 captures actual formula completion with celebration animation paused at representative frame; no image editing.

Only three prototype prompt families: percentage/currency chord, AutoFit Alt H O I, AVERAGE/MIN/MAX by difficulty band. Timers/scoring/recovery/pause/audio basic synth present; full catalogue/themed runs/production art not implemented. Prototype is reference, not production architecture. Original Start bug fixed: render loop used to recreate buttons every40ms; overlay caches content now. Preserve stable Start/Resume/Replay DOM in production.

Linux Chromium checks already exercised three families, wrong-letter recovery, reverse chord order, formula without F4, pause/success hold, round-end no partial, and no overflow at 1440/960/390. Do not equate these with full Windows certification.

## Verification preferences

TRUST existing research and user's successful 12-trial Windows Edge structured export broadly. Do not start exhaustive recertification. User explicitly wants small quick checks, agent automation where easy, and short hosted native Windows mini-tests with structured JSON output where user execution is faster. Existing input-check.html is prior art. Native Chrome follow-up is focused/representative. Only actual gaps/new uncertain input need attention. Test input/time/round behaviour, not Excel execution or calculated-sheet results. Visuals get clarity/feel review. User uses Windows Edge; keyboard layout/version coverage must reflect evidence, not assumptions.

## Assets and visual references

assets/audio/acid-breaks-471277.mp3: downloaded user-selected Pixabay “БИТВА ( Acid Breaks ) - ВЛАДИСЛАВ ЗАВОРИН”, 8,444,928 bytes, duration263.904s (~4:24), identified by ffprobe. Source JSON with URL/hash and license summary saved alongside, assets/README.md explains provenance. No user reupload needed. Not yet wired into game. Use one track and suitable default sounds first; all replaceable. Prefer researched royalty-free existing assets/procedural code over crafting every asset from scratch.

research/trippy-visual-references.md is detailed source/usage guide. References Jet Set Radio/Tetris Effect/DDR/Wipeout plus Liquid Shape Distortions and HYPERPOP vaporwave. Liquid Shape Distortions WebGL candidate is MIT (notice captured in research/liquid-shape-distortions-MIT.txt); adapt render component, not editor/export/analytics stack. HYPERPOP theme AGPL-3.0-or-later; use as inspiration for independently authored CSS by default. No such code integrated yet.

Reddit oldskoolrave thread 1oziuaa, YouTube 0MjNsNW8DvM and Exotica Jesus On E's blocked (403/browser verification), do not claim playback viewed. User subsequently supplied FOUR STILL PHOTOS directly viewed in chat: (1) blue curved trails/overlapping forms with white/red patterned highlights on black, (2) red-white thin wireframe fan, (3) small shaded grey/blue polygons tiled across acid-yellow field, (4) red/green and magenta raster-band columns plus yellow rectangle on black. These are concrete visual guidance. Proposed trail/fan/tile/raster motion is an adaptation inferred from stills, not observed playback. Bold limited palettes/pixel edges/repeating geometry/distinct scenes; background can intensify or switch on achievements, keep foreground crisp.

User upload Jesus_On_Es.lha preserved/extracted in research/jesus-on-es. Contains 16 ProTracker MOD music modules ONLY (M.K. signatures, first recognised by ffprobe), no visuals/video/demo binary/disk image. Archive inventory+README saved; no playback/listening performed, no reuse license. Not replacing selected soundtrack.

## Ticket graph

11 chord round + portable project: no blockers.
12 ribbon sequences ->11.
13 keyboard formula ->11.
14 finance shortcuts ->12,13.
15 six formulas ->13.
16 difficulty/themed runs ->14,15.
17 avatar/celebrations/audio ->11.
18 replaceable rave backgrounds ->11.
19 focused checks/tuning/static-output validation ->14,15,16,17,18.

Ticket 11 is implemented and ready for human play review; tickets 12–19 remain ready-for-agent. implementation-index.md links each. Do not republish or renumber them.

## Workspace/tools

/workspace; local Markdown tracker docs/agents/issue-tracker.md, triage-labels.md, domain.md; glossary at root. Read current AGENTS.md instructions as they may be refreshed. Matt Pocock skills installed enabled1.3.2 under /home/agent/.codex/plugins/cache/mattpocock/mattpocock-skills/1.3.2/skills/ . implement skill at engineering/implement/SKILL.md; read before use. Do not spawn agents unless applicable skill/user authorises delegation. Old research agents finished.

Cloud environment ID ccarenv_b64_Y2NhcmVudl83OTBjMjBjMDQ2OTg4MTkxYjI1NjJkM2QwMTY0ZWRhNA. Can start across turns; wait when needed. Exec sometimes needs retry after environment-context refresh. Network/server/Chromium may require sandbox escalation via auto-review. No current server assumed alive. Headless Playwright available via require('playwright'), installed Chromium /usr/bin/chromium with --no-sandbox; default browser download absent. Prefer scripted checks, no CUA needed so far.

Prototype run: python -m http.server 3000 --bind 0.0.0.0 --directory .scratch/excel-arcade/prototype. Latest route /play.html. Check current cloud status and service response before fresh link. Last configured preview https://790c20c046988191b2562d3d0164eda4--3000--preview.chatgpt.site/ . Not public product hosting. Read Cloud runtime skill for current preview rules; offer previews, open only on request.

Preview operation update 2026-12-10: production Vite preview is in /workspace/excel-reloaded on port3000. A 403 was reproduced as Vite Host rejection; fixed for the server session using __VITE_ADDITIONAL_SERVER_ALLOWED_HOSTS set to the exact configured Cloud preview hostname before npm run preview -- --port 3000 --strictPort. Do this on restart using the current environment portal hostname. Do not hardcode Cloud origins in the app or disable host checks globally. Host-header requests for HTML/JS/CSS returned200 after the fix.

Public preview published 2026-12-10 with user approval after the Cloud portal denied access. Live URL: https://excel-reloaded-arcade-preview.kieran-adair324288.chatgpt.site . Public Sites audience and successful deployment confirmed. Reuse the existing Site; IDs and hosting checkout are in public-preview.json. GitHub remains the canonical application source; /workspace/sites/excel-reloaded-preview is the hosting snapshot only. No gameplay changes or further tickets implemented. Earlier checkpoint statements that no public deployment exists are superseded by this update.
