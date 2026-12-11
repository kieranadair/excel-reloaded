# Arcade screens, character roster and multiplier progress

Status: ready-for-agent
Completion: not started
Spec approval: pending user review
Interview: agreed; /to-spec requested 2026-12-11
Verification split: approved by user 2026-12-11

## Problem Statement

ExcelReloaded's small start and results overlays do not deliver the anticipation and payoff of an arcade game. There is only one character, and repeated reactions lack personality and variety. Players cannot see how close their clean streak is to the next multiplier, and results do not explain the linked runs and milestones earned during the round.

## Solution

Create a keyboard-driven arcade journey: title and mode selection, eight-character selection, a large three-second countdown, the existing 90-second game, then an explosive score reveal and named award breakdown. Enter on results returns to character selection for another round. Add cosmetic pixel characters with varied shared reactions and individual signature moves, and a functional segmented multiplier progress bar.

The existing original avatar remains the default. Character choice affects appearance and reactions only. Keep the rave-flyer colours, original pixel art, huge scores and earned screen-wide celebrations. Preserve the accepted gameplay layout and rules.

## User Stories

1. As a player, I want an animated arcade title screen, so that the game feels exciting before a round begins.
2. As a player, I want Single Player selected by default, so that I can enter the playable mode immediately.
3. As a player, I want Multiplayer marked Coming Soon and unavailable, so that I understand it is a future mode.
4. As a player, I want arrows and Enter to control the menus, so that I can keep my hands on the keyboard.
5. As a player, I want a playful keyboard instruction on the title and character screens, so that the control scheme is obvious.
6. As a player, I want eight characters in one grid, so that I can quickly see my options.
7. As a player, I want the original avatar highlighted on my first visit, so that character selection is optional in practice.
8. As a player, I want the highlighted character's name and one-line personality reference, so that choosing feels fun.
9. As a player, I want Enter on my highlighted character to start the round, so that there is no separate confirmation or Start action.
10. As a player, I want my character retained between rounds, so that replay does not require selecting it again.
11. As a player, I want a fresh session to use the original character, so that no account or saved character preference is required.
12. As a player, I want a huge 3, 2, 1, GO countdown, so that I can prepare my hands.
13. As a player, I want music to begin with that countdown, so that anticipation carries into gameplay.
14. As a player, I want the full 90 seconds after GO, so that choosing and preparing cost no playing time.
15. As a player, I want character choices to have identical gameplay, so that I can choose purely on personality.
16. As a player, I want small reactions to correct keys and varied moves for completed challenges, so that my character feels responsive.
17. As a player, I want character-specific combo moves on multiplier increases, so that building a streak has extra flair.
18. As a player, I want those moves randomly varied, so that the same achievement is visually unpredictable.
19. As a player, I want recovery to celebrate multiplier increases again, so that rebuilding after a miss still feels rewarding.
20. As a player, I want animations to leave input and timing uninterrupted, so that visual rewards never hinder my next challenge.
21. As a player, I want a slash-style progress bar under the streak/multiplier, so that I can see the next multiplier approaching.
22. As a player, I want one segment per clean challenge, so that progress reflects completions rather than individual keystrokes.
23. As a player, I want a miss or timeout to visibly reset progress, so that the existing streak rules are clear.
24. As a player, I want a full MAX bar at 4x, so that I know the multiplier is capped while my streak can continue.
25. As a player, I want a large end-of-round explosion, so that finishing feels like an arcade reward.
26. As a player, I want my score prominently counting from zero to the final total, so that the points have a satisfying payoff.
27. As a player, I want named linked-run awards, their bonuses and milestone counts, so that results recognise what I achieved.
28. As a player, I want completed challenges, best streak, Misses and Timed Out totals, so that I can understand my round.
29. As a player, I want Enter to activate Play Again after the reveal, so that returning to character selection is fast.
30. As a player, I want held keys prevented from accidentally advancing screens, so that I remain in control.
31. As a player, I want full arcade effects always enabled, so the game consistently delivers its intended energy without an FX toggle.
32. As the owner, I want to approve character images and then their moves before integration, so that the cast matches the intended style.
33. As the owner, I want cheap automated verification and concise user playtests, so that development avoids expensive agent browser work.

## Implementation Decisions

### Screen flow and keyboard ownership

- Flow: title/mode selection -> character selection -> start countdown -> gameplay -> results reveal -> results ready -> character selection on Play Again.
- Title offers Single Player and disabled Multiplayer — Coming Soon. Multiplayer cannot enter gameplay or initiate networking. Highlight/unavailable treatment must clearly convey its state.
- Both title and character selection show exactly: “Arrows to choose. Enter to start. Mouse? Wrong department.” Title asks for a mode; character selection asks for a player/character.
- Use arrows for selection and Enter for activation. A two-by-four character grid is an initial implementation layout, not a new gameplay constraint. Original avatar is initially selected. No separate Start button or confirm-character action.
- Menu progression/character selection are keyboard-only. This does not remove existing presentation-setting controls or browser behaviour. Preserve pause controls; Escape from character selection may return to title, as agreed during the keyboard-control discussion.
- A fresh Enter press on results activates the default Play Again option and returns to character selection. A second fresh Enter starts its countdown; never jump directly from results to gameplay.
- Repeated/held Enter, input composition and keys held across screen boundaries must not activate additional screens or complete the first gameplay step. Share the existing fresh-input discipline, without routing menu arrows into challenge recognition.
- Character selection lives in memory across replay, not in browser storage. Reload/new application session returns to Max Cells. Keep existing Music/Sounds preference persistence unchanged.

### Start countdown, music and focus

- Selecting a character with Enter starts music and a large full-screen 3, 2, 1 countdown lasting three seconds, followed by GO and active play.
- Round and first-prompt clocks remain untouched before GO. Challenge recognition does not run during title, selection or countdown. Countdowns do not earn points, errors or milestones.
- Keep random track selection without immediate repeats, respecting Music/Sounds preferences and loading only the selected track. Play Again on results does not start music; Enter on character selection does.
- Pause freezes active gameplay and music; resume preserves position with the existing resume countdown. Preserve the existing focus-loss protection during startup as well: do not silently consume gameplay time in a hidden/unfocused page. Initial and resume countdowns must not be confused when deciding music playback.
- At round end, preserve the existing one-second music fade. No separate results track or expanded library is required.

### Roster and visual approval

Roster recast requested 2026-12-11 before integration. Human appearances in earlier sheets are superseded. New canonical reference: references/recast-roster.png. Keep the same thematic move concepts; names and representation change as below.

- Rhea Decksheet: Black woman, cyberpunk-noir detective.
- Zero Cell: East Asian nonbinary hacker.
- Nia Array: South Asian woman, Matrix-inspired rebel.
- Sheet Racer: Latino man, retro-future racing driver.
- 0.08: East Asian woman, Bond-inspired tuxedo spy.
- Luke Cellwalker: Middle Eastern man, space apprentice.
- RoboCopy and original Max Cells retained.

Recast explicitly approved: “Looks good /implement”. Implementation resumed; do not use the earlier human pose sheets.

| Inspiration | Character | Selection line |
| --- | --- | --- |
| Original pixel avatar | Max Cells | All sheet. No surrender. |
| Blade Runner | Rhea Decksheet | I've seen spreadsheets you people wouldn't believe. |
| Hackers | Zero Cell | Hack the workbook! |
| The Matrix | Nia Array | There is no mouse. |
| Speed Racer | Sheet Racer | Go, formula, go! |
| James Bond | 0.08 | Licensed to fill. |
| RoboCop | RoboCopy | Your move, spreadsheet. |
| Star Wars | Luke Cellwalker | You must feel the formulas flow around you. |

- Keep the original avatar, adding seven distinct themed pixel skins with readable silhouettes and personalities. Use the game's fluorescent rave palette; do not move towards realism. Produce original assets rather than extracting film/game artwork.
- All eight characters have identical input requirements, challenge sampling, timing, points and multipliers. No abilities, stats, unlocks or character progression.
- Approval order: specification and tickets first; character images in chat next; moves approved after appearances; integration only after both approvals. Begin image review with Rhea Decksheet, RoboCopy and Luke Cellwalker, then resolve the remaining cast. No temporary showcase app during the initial image stage. Use compact grouped comparisons to minimise token cost.
- Exact silhouettes, individual special choreography and final asset technique are deliberately left to those design tickets. They are not grounds to silently invent approval or block specification publication.

### Reactions and signature moves

- Share a varied pool of basic moves, including small correct-key reactions and challenge-completion movements.
- Give every character 5–7 individual signature combo moves; six is a suitable implementation default within that range. Do not add a hierarchy of moves, difficulty tiers or gameplay rewards.
- A multiplier increase triggers one randomly chosen signature move. Rebuilding the same multiplier after a reset triggers another move. Avoid consecutive repeats for that character during the session.
- Signature randomness is cosmetic and must not consume or influence curriculum sampling randomness. Skins and moves stay replaceable through presentation configuration.
- Existing linked-run and higher-streak callouts/reactions remain. Those achievements do not independently become new signature-move triggers; a simultaneous multiplier increase still triggers its move once.
- Animations never delay input, award points, change deadlines or extend the existing success hold. Keep keys and the illustrative sheet readable, including when basic and milestone reactions coincide.
- Full FX is always enabled. Remove the FX toggle, saved Reduced FX preference and automatic system-motion reductions. Pause/hidden-page freezing and unsupported-renderer fallback remain. No sampled character voices are required.

### Multiplier progress

- Add a visible segmented slash bar beneath the streak/multiplier display; it is functional progress, not ambient decoration.
- Preserve existing clean-completion rules. Partial input and individual keys do not fill it. Completing a challenge containing a miss earns ordinary points but leaves the streak and bar at zero; the next clean challenge starts rebuilding.
- Miss or timeout: streak 0, empty progress bar, multiplier 1x. No literal 0x scoring.
- Existing thresholds: streak 5 -> 2x; 10 -> 3x; 20 -> 4x. Threshold completion retains its existing new-multiplier award.
- At 1x show 0–4 filled segments out of five. Reaching five activates 2x and starts its five-segment stage at zero. At 3x show progress across ten segments towards 4x. At 4x keep the bar full with MAX. Provide readable current multiplier and progress information alongside visual segments.
- Examples: streak 4 = 1x, 4/5; streak 5 = 2x, 0/5; streak 9 = 2x, 4/5; streak 10 = 3x, 0/10; streak 19 = 3x, 9/10; streak 20+ = 4x, full MAX.
- Streak can grow beyond 20 and retain existing milestone celebrations. No new scoring levels.

### Results reveal and award record

- At zero, end recognition and freeze final score immediately, following existing unfinished-prompt and unfinished-run rules.
- Show approximately one second of a major explosion, then approximately two seconds of score count-up from zero to the authoritative final total at the top of the screen. Reveal statistics/awards and Play Again afterwards.
- This approximately three-second reward sequence cannot be skipped by mouse or keyboard. Held keys cannot queue a replay.
- Results show the selected character and retain the game's visual personality. Do not add a performance grade or reinterpret the score through a rating.
- General statistics: completed challenges, best streak, Misses (incorrect keypress count) and Timed Out (expired challenge count). There is no Skip action or skipped statistic.
- Retain round-wide records of awarded linked runs and streak milestones rather than relying on the current prompt's transient callouts. Group repeated named achievements with counts; show linked-run bonus totals and milestone counts. Only actually earned flawless-run bonuses are listed as bonus awards. A streak milestone has no extra bonus merely because it appears in results.
- Award breakdown explains the existing final score; do not count bonus points twice or manufacture additional points. Keep history bounded to the current round and discard/reset on a new round. If none were earned, show a concise empty state without inventing awards.
- Results reveal and stat calculation cannot modify the final score or continue a previously unfinished run.

### Architecture and repository boundaries

- Extend the existing event-driven round engine for authoritative award history and startup timing where appropriate. Keep menu/character presentation outside correctness/scoring. If needed, introduce one small event-and-clock session controller for screen flow rather than scattering navigation state across components.
- Prefer existing seams: game events with elapsed time and supplied randomness; audio lifecycle with fake playback. Reuse the existing scoring/streak state to derive bar progress rather than maintaining a competing counter.
- Keep the static TypeScript/Vite/React delivery model and root/subdirectory portability. Bundle adopted runtime assets and their provenance. No server, secrets, new account service or database.
- Preserve the original accepted prototype and existing gameplay layout, catalogue, formula entry, ribbon/sheet simulation, background rotation and ordinary reward behaviour.
- Code remains self-explanatory. Supporting evidence uses TXT/JSON; Markdown is limited to the existing planning/control conventions. Temporary studies stay separate from production entries/assets and are purged after approved decisions are captured.

## Testing Decisions

- User approved the split: agent runs cheap automated checks; user performs every browser, keyboard-feel, appearance, animation and audio playtest. No agent browser tooling or screenshot sweeps.
- Test external behaviour through the highest practical event-and-clock seam. Prefer the existing round reducer and its injectable time/randomness; add a session controller seam only where menu flow cannot be exercised there. Existing round, themed-run and audio lifecycle tests are prior art. Do not test private component structure or mirror rendering code.
- Verify title -> selection -> countdown -> gameplay and results -> selection -> countdown. Assert disabled multiplayer is inert, fresh-key boundaries, full playing time after countdown, and round/selection reset contracts.
- Verify clean completions at 4/5, 9/10 and 19/20, MAX, mistake/timeout resets and recovered-prompt behaviour. Existing scoring values must remain unchanged.
- Verify named award history survives prompt transitions, groups repeated awards correctly, resets on a new round, does not award unfinished runs, and cannot change final score. Cover a completion that earns both a streak milestone and run bonus.
- Verify signature selection only on multiplier increases, re-earned triggers, pool membership and immediate-repeat prevention with controlled randomness. Verify cosmetic randomness cannot affect gameplay sampling. Do not write tests asserting artistic pixel coordinates.
- Extend fake-audio lifecycle tests for music starting at initial countdown, no selection-screen playback, pause/resume and results fade. Preserve lazy track loading and stale-promise/fade guards.
- Use focused tests/typecheck during implementation and the existing full cheap test/build/offline root-and-prefix audit pipeline for the completed change. Documentation-only spec publication needs repository hygiene checks, not runtime/browser verification.
- User checks will be short: keyboard journey/no held-key accidental starts; eight-character readability and approved motion variety; countdown/music timing and pause recovery; bar correctness; results legibility, pacing, totals and replay. Full-screen Windows laptop/monitor, Edge and Chrome as practical; no half-screen optimisation or broad browser matrix.
- Record automated evidence, actual user feedback and pending manual checks separately. Neither proposed art nor unperformed browser checks count as accepted.

## Out of Scope

- Working multiplayer, networking, accounts, leaderboards, stored scores or personal bests.
- Persisted character choice, character unlocks, abilities or advantages.
- Grades, new scoring formulas, new multiplier levels, harder-move tiers or new challenges.
- Skip controls for gameplay or the results reveal.
- Real Excel execution or formula evaluation; the sheet remains an authored illustration.
- Mobile/half-screen redesign, agent browser QA, new music tracks, sampled film/game audio or character voice acting.
- Producing character images, animation assets or implementation tickets as part of this specification-writing step.

## Further Notes

- The interview is complete; the user's /to-spec request advances the agreed design to this specification. Status is ready-for-agent per the specification workflow; spec review/approval is recorded separately and is not approval of character artwork or moves.
- Next: user reviews the specification, then /to-tickets breaks it into reviewable work with explicit character-appearance and move-approval gates. Do not generate art or integrate characters before those stages.
- Existing architectural decisions about portable delivery, input/scoring, replaceable visuals/audio and verification ownership continue to apply. This feature adds presentation and an explanatory record; it does not supersede those contracts.
- At completion, extract current behaviour into the product description and any enduring vocabulary/architectural trade-offs into their established homes, then purge completed scratch work according to the repository lifecycle. Current released-product documentation remains unchanged until implementation.

User update 2026-12-11: remove Reduced FX entirely; effects are always on. This overrides earlier Reduced FX requirements in tickets and move-review notes. Music/Sounds controls and pause/focus protections remain.

User update 2026-12-11: remove manual Scene control too. Automatic 20-second active-play scene/palette rotation remains; players do not manage visuals.
