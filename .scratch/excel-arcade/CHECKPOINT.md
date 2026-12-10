## Latest direct layout feedback — 2026-12-10

User reconsidered needing the workshop and supplied direct removals; exact list in `design/layout-declutter-feedback.json`, attached to20. **Do not wait for a workshop export.** Pending decluttering: remove90secondsslogan/errors-timeouts ticker; Windowskeyboard/chord/arrows/no-skip platformline; YourNextMove/Watchselectedcells/sheet-illustration help; YourMove/FollowInOrder variants; LIVE; Player01; avatarResetRefocus/Streak00; Beststreak/Cleanruns. **Keep Executionwindow and remainingtime; remove Leveln.** Display cleanup only, preserve game scoring/timers/streak/run logic. Feedback recorded, not yet implemented/deployed. User requested reply exactlyconfirmed. Prior workshop wait instructions below superseded by this feedback.

## Current task — static layout workshop, version18

User still dislikes layout space usage and requested temporary editor/options. **Do not start19 or22: await chosen layout/export, then revise20.** Published https://excel-reloaded-arcade-preview.kieran-adair324288.chatgpt.site/layout-lab.html . Four starters ACompactsplit/BWideworkbook/CInputabovesheet/DSheetright. Six independently movable/resizable real game components: sheet+formula, ribbon, task/instructions, keys, score/clock, avatar. Full-window or laptop1366x768/monitor1920x1080 target canvas. Drag blue label, resizebottomright, pixelinspector,8pxsnap, keyboardarrows onlabel. Clean guides/largerpreview controls. Static samples chord/accountingdropdown/XLOOKUP, no gameplay/audio/timer. Export JSON for user to attach or paste; contains viewport, six pixelrectangles, preset/sample/note. No saved server/game history.

Source81c7f36263645722a6a79a6af1647b63c4e35aab; hosting7d2a41591375e9b9677dce39baa6682c4a682bc9; publicversion18 succeeded (IDs public-preview.json). Evidence design/layout-workshop.json. Code layout-lab.html,src/layout-lab.tsx,src/layout-lab.css; Vite multi-entry builds separate editor; App exports pure ScriptedSheet/WorkbookRibbon for reuse. Main game layout/behavior unchanged, editorCSS/JS excluded from main entry.100tests/typecheck/build/whitespace pass; cheap preset bounds/built asset refs pass. **No agent browser checks**, per WORKING_RULES.txt; user handles actual editor feel. Await JSON/preference/feedback; do not claim visual acceptance. Previous half-screen and agent-browser exceptions remain superseded by rules below. Temporary formula tester retained. Music13tracks22 deferred after19.

## Mandatory latest user rules — 2026-12-10

Read `/workspace/excel-reloaded/WORKING_RULES.txt` first (also linked from repo AGENTS.md/DEVELOPMENT.txt). Full-screen laptop/monitor play only; **no half-screen monitoring/testing**. Self-explanatory code; **no Markdown in application codebase**, TXT/JSON for new supporting docs, preserve required existing tracker/control files. Agent may run only cheap/fast automated checks. **ALL browser work belongs to the user**, overriding every earlier cheap-browser exception, screenshot/viewport checklist and generic skill QA rule. Ask concise questions; open-ended/A/B/C/D feedback, minimal temporary mockup sites and downloadable structured user-returned outputs are allowed as useful. Pass these rules to any coding/review agents. Old full/half and browser-check wording below/archives is historical and superseded. This instruction-only turn changes no app/build/deployment or acceptance status.

# Resume here — Excel arcade, public version17

Updated2026-12-10 after ticket20 and user-requested chord patch23. Canonical repo `/workspace/excel-reloaded`, main, GitHub `https://github.com/kieranadair/excel-reloaded`. Root `/workspace/.scratch/excel-arcade/CHECKPOINT.md` is synchronized entry point. Read this first. Prior complete checkpoint retained as `checkpoint-before-layout20.txt`; older prototype/design history remains preserved.

## Current result and next action

User accepted boxed formula presentation: “This looks great.” Ticket20 final layout refinement implemented, plus additional user bug23 live chord highlights. **Published version17; user visual feedback pending. Next19 focused final checks only after feedback/request. Music expansion22 follows19, explicitly deferred.** Do not silently start remaining tickets or music downloads.

Live https://excel-reloaded-arcade-preview.kieran-adair324288.chatgpt.site . Same public Site; native succeeded publication. `public-preview.json` owns exact IDs. Runtime af30881 layout,06da6abd757f884b4956566608fb54f904deb260 chord cue fix; hosting f72fd8890e8518717735f244340ce2d13a1f3d31. Metadata commits follow these. Git for currentHEAD.

## Changes and validation this round

- Single chosen Split deck only: desktop max1080px, peripheral gap22px, sheet/command gap16px, near-balanced1:.94 columns for more key space. Desktop minimum height clamp500–640px based on viewport; compact stacked fallback at900px resets minimum. Explicit sheet metric/value proportions, preserved AutoFit widths, stronger sheet/formula/ribbon labels, wrapping ribbon tools and compound chords, peripheral avatar gap24px. Ready/pause/results control rules retained. Static layout review only, no browser claims.
- **Chord patch23:** UI had used historical acceptedKeys, but recognition already required simultaneous holds. Hints now use current heldCodes excluding blocked keys, normalise L/R modifiers. Released required keys unlight without a miss. Current ordered compound-chord keys also light individually; completed ordered steps remain accepted. Success hold retains completion snapshot. Recognition/scoring/timing unchanged; canonicalKey moved to shared key-labels.ts. No database/input scope expansion.
-99tests/full suite passed for layout;21targeted round/deletion tests after chord patch (includes separate taps no award/no miss then overlap success). Typecheck/build/whitespace passed after patch. Both review rechecks clear. No browser matrix/captures/native certification.
- Evidence `implementation-20.json`, `implementation-23.json`, `single-layout.json`, `layout-review.json`. Issues20/23 ready-for-human pending visual feedback, not claimed accepted. User21 approval recorded exactly in implementation-21.json.

## User playtest criteria

1. Full-screen laptop/monitor: sheet, nearby keys/instructions/ribbon readable and comfortable, sidebar separated. Try short chord, long ribbon path, select/delete and XLOOKUP; no overlap/horizontal page scrolling.
2. Before completing a chord, hold then release one required key: light follows hold, no X or points. Hold all simultaneously to complete. Try current compound chord too.
3. Start/pause/resume/countdown/successhold/results reachable; workbook/key area stays clear. Check milestone/ordinary feedback and ReducedFX once. Report approximate window size if awkward.

## Deferred music22

Saved17userlinks as13unique tracks in `issues/22-expand-music-library.md`; Classic3/4/5/7 duplicates deduplicated. All original unique URLs retained. Blocked by19. No research/download/audio/playback changes this round. Preserve existing Acid Breaks until this follow-up; when started verify availability/license/provenance and simple library behavior, no backend.

## Preserved decisions and working rules

- User strongly prioritises token/processing economy: agent cheap/fast targeted automated tests/typecheck/build only; user ALL browser, visual/audio/native Windows Edge playtests. No agent browser work. Small hosted input logger only genuinely uncertain cases. Historical browser evidence is not current certification.
- Self explanatory code, strictly no new Markdown in application code; existing local tracker/spec Markdown allowed. New evidenceJSON/docsTXT. Implement skill installed `/home/agent/.codex/plugins/cache/mattpocock/mattpocock-skills/1.3.2/skills/engineering/implement/SKILL.md`; apply on /implement; keyboard/elapsed-time seam agreed. Code-review baseline pretaskHEAD, fresh standards/spec reviewers, fixes separate commits. No pending agents.
- Portable static TypeScript/Vite/React Windows Excel arcade, solo90s, speed/correctness not beat. Keys always visible, noSkip, no accounts/backend/multiplayer/leaderboard/saved scores. Preferences music/sound/FX only. Sheet authored visual illusion, never build Excel/evaluator/workbook.
- B Split deck retained, A/C retired. Score/avatar peripheral. Giant slogans earned streak/run only; ordinary success gains/avatar/cell effects1.1s hold. Accepted audio17, ten backgrounds18 unchanged.
- Boxed formula winner: only =FUNCTION boxed with per-letter progress; same-size unboxed args dim then coloured after final letter, Enter confirms. Six functions AVERAGE/MIN/MAX/SUMIF/COUNTIF/XLOOKUP. No manual args/navigation/F4 in them; independent F4 shortcut remains. Formula15s/base60000; select/delete ordered25000/10s. Temporary `public/formula-entry-lab.html` retained as reference.
- Rows delete Shift+Space thenCtrl+Minus; columns Ctrl+Space thenCtrl+Minus; selection visibly precedes deletion. Accounting Alt,H,A,N,Enter US default; Alt,H,K comma style. PasteSpecial Alt,E,S visible popup thenV/F/T andEnter. Detailed research preserved.
- Engine preserves ordered progress after error, clean streak breaks on miss, extra/stale held keys block, pause clears physical tracking, explicit3s countdown,1.1shold, no unfinished award atzero.34equal bag entries (28shortcuts+6formula),23families, themedruns and difficulty30/60s. See current code/spec and previous checkpoint for full invariants.
- Backgrounds Fractaloverdose/Acidxerox/Seahorse/Psychotropic/Chrome/Sonic/Hardcore/Dreamscape/Pressure/Spectral,7sharedpalettes,20sactive rotation/manual, percompletiondeformation, bounded20fpsworker,ReducedFXstatic; accepted user allpass. Do not reopen aesthetic exploration.
- **Reload full visualize skill before creating/updating an in-chat visualization.** Preserve all prototype/studies/reference files and provenance. Prototype hashes/complete chronology in prior checkpoint. No current need to reread archives.

## Publishing/tool continuation

Use same public Site and preserveaudience; Cloudportal rejecteduser, never share it again. Sites skill before publishing. Hostingcheckout `/workspace/sites/excel-reloaded-preview` separateGithub. Official helper unavailable historically. `/tmp/push-excel-preview.py` hiddenTTYstdin accepts fresh nativecredential, no tokenfiles/logs/args; credential onlytoolmemory, clear afterward. Copy source/public/scripts/dist while preserving hosting.git/.openai/hosting.json, commit/pushsource, archive manifest+dist, native save matching fullSHA then deploy. Native succeeded+URL sufficient; no browser needed. Offer/open onlyonrequest. Do not redeploy metadata-only changes.

Currentpublication project appgprj_6b19ee91adc88191b16ee6b2317f64e2; version/deployment in public-preview.json. Environment ccarenv_b64_Y2NhcmVudl83OTBjMjBjMDQ2OTg4MTkxYjI1NjJkM2QwMTY0ZWRhNA; wait whenstarting, retryaftertoolrefresh if temporarilyunavailable. Workspace/tmpwritable, rootgitmanaged usecanonical. Networkgitpush mayneednormal escalation. Do not assume server running; prior previewbindEPERM neverbypass. npm test/typecheck/build. No dependencyinstallneeded. Usercompacts; no compacttool.
