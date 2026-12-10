# 20: Refine the final gameplay layout

**What to build:** Fine-tune the single gameplay layout with the complete content and arcade presentation in place, keeping keys, instructions, ribbon and sheet readable with minimal eye movement.

**Blocked by:** 16: Add escalating difficulty and themed runs, 17: Deliver the arcade character celebrations and audio, 18: Deliver interchangeable rave backgrounds, 21: Improve input hints and formula flow.

**Status:** ready-for-human

**Completion:** completed and accepted by user, 2026-12-10 (public version24).

Spec: [Excel arcade — solo first release](../spec.md).

User requested this follow-up on 2026-12-10 after retiring layouts A and C. Schedule it after content/difficulty and visual/audio work, before ticket 19 final compatibility checks and tuning. Ticket 16 transitively depends on catalogue tickets 14 and 15.

- [x] Review representative short chords, long ribbon paths, all six formula workflows and themed runs using the complete presentation.
- [x] Refine the single Split deck composition with user feedback: sheet left, nearby instructions/key hints, peripheral score/avatar; minimise eye travel at full and half-monitor widths.
- [x] Tune spacing, vertical use, hint wrapping, sheet/ribbon legibility and avatar/effect separation. Check ready, active, success hold, pause/countdown and results.
- [x] Keep foreground prompts readable during large celebrations and reactive backgrounds, including reduced FX. Preserve scoring/input/timing rules.
- [x] Keep one maintained gameplay layout. If temporary design experiments help, resolve them into the chosen layout rather than restoring an enduring layout selector or duplicating sheet implementations.
- [x] Use cheap automated checks and a focused user full-screen playtest, with all browser work owned by the user; record decisions and update the single-layout checks before ticket 19's final verification. Preserve historical prototype/screenshots as references.

## Comments

2026-12-10: User inserted ticket21 before this layout pass. Review grouped words, enlarged separators, prefilled formula arguments and select-then-delete alongside the complete presentation. Execution order21 → 20 → 19.

2026-12-10 implemented: af30881. Single Split deck refined; 99tests/typecheck/build passed. Agent reviewed authored structures/layout rules statically; no browser/capture matrix per explicit user verification preference. Focused visual pass criteria and pending checks in implementation-20.json; user acceptance not yet recorded. No gameplay or soundtrack changes. Music follow-up22 saved after19.

2026-12-10: Published existing public Site version17. Spec/standards reviews clear after live-chord patch. User visual feedback remains pending; see implementation record.

Latest user rules2026-12-10 supersede prior checklists: full-screen laptop/monitor only, no half-screen checks. Agent cheap/fast automated tests/typecheck/build only. ALL browser checks/captures belong to user, no exceptions for agent browser wiring. Use short questions, minimal mockup sites or structured user-returned outputs when useful. Self-explanatory code; no Markdown in application code; WORKING_RULES.txt is authoritative.

2026-12-10: User still unhappy with space use; requested temporary static layout editor/options. layout-lab.html supplies four starters and six draggable/resizable real game components, full-screen laptop/monitor targets, clean/larger preview and downloadable JSON. Main game layout unchanged until selection/export. Evidence design/layout-workshop.json. All browser checks user-owned.

2026-12-10 initial direct decluttering feedback recorded in design/layout-declutter-feedback.json. User reconsidered workshop; do not require exported arrangement to proceed. Remove named ticker/platform/sheet-help/eyebrow/LIVE/player/avatar status and extra best-streak/clean-run displays. Keep execution window and time, remove LEVELn. Pending implementation; not claimed deployed.

2026-12-10 direct revision: expand full-screen footprint (cap1760px, viewport-height main panels), input slightly wider than sheet1.08:1, modestly larger inner/sidebar spacing18–24/28–38px, larger sheet/input fonts, translucent input own thin yellow outline, solid sheet, no shared boundingframe. Widen sidebar210–260px, keep score compact/horizontal stats, enlarge avatar. All preceding requested text removals implemented. User visual review pending; no agent browser. Exact configuration design/layout-declutter-feedback.json.

2026-12-10: Direct expanded/decluttered revision2831244 published as public version19.100tests/typecheck/build/whitespace and both static review axes pass. No agent browser work. Await user full-screen feedback; no workshop/export requirement.

2026-12-10: User requested prompt near upperthird, narrower input/wider sidebar, larger point popups and newspaper-like yellow headlines. Implemented ff73698, publicversion20.100tests/typecheck/build/whitespace and both reviews pass; no browser checks. All34challenges have authored headline copy; existing gameplay/input/scoring unchanged. User visual feedback pending.

2026-12-10 follow-up: use contextual formula descriptions and Complete! success text. Move themedrunprogress out of instructionpanel into full-screenintro then avatarcounter/halo, with finalbonus payoff. Implemented aa7745d,101tests/typecheck/build pass, userbrowserfeedback pending. Success-only run.completed counter added; existing score/flawless rules unchanged. Evidence design/run-avatar-presentation.json.

2026-12-10: Published contextual descriptions and avatar-run presentation as publicversion21. Spec/standards clear,101tests/typecheck/build pass. Evidence design/run-avatar-presentation.json. Await full-screen user feedback, no browser verification claimed.

2026-12-10: User “Perfect” accepted prior runpresentation. Additional cosmetic refinements: ExcelReloaded brand with same white/yellow split, points rise near score before fading. be6b404 + sharedsizing reviewfix80e7c9e, publishedversion22. Build/typecheck/reviews clear, no browser or repeatedenginechecks.

2026-12-10 user insertion correction implemented8998dd5, publicversion23. Select axis first thenCtrlShiftEqual, scripted selectionvisible, no Insertdialog.105tests/build/reviews pass; usercheckpending. Decision research/insert-workflow-decision.json.

2026-12-10: User reversed single-route limitation and requestedboth. Implemented36d4a94, publicversion24. OneaxisviaInsertdialogR/CEnter;2rowsviaShiftSpace/ShiftDown/insertchord.35entries/29shortcuts+6formula;108tests/build/reviews pass. Researchdecision updated preservingpriorhistory. Usercheckpending.

2026-12-10 final acceptance: User: “All looking good. Finish this ticket.” Current publicversion24 accepted. Ticket20 and its input/chord follow-ups are complete. No fresh exhaustive native certification claimed. Ticket19 is next when requested; music22 remains deferred until after19.
