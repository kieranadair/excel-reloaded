# Keyboard-only arcade flow refinement

Status: ready-for-agent
Completion:01–04 published;02/03 owner-approved.05–09 pending; owner follow-up is ticket10.04 visual feedback pending.
User acceptance: Detailed flow agreed through Q43; specification requested. No prototype phase. Verification split proposed using existing cheap checks and owner browser feedback.

## Problem Statement

EXCELRELOADED has a strong approved look and enjoyable gameplay, but menus,
sharing, score entry and results include click-oriented controls, repeated
copy and unnecessary choices. Computer battles and best-of formats add setup
without serving the intended friend-versus-friend experience. Players should
navigate a coherent arcade flow entirely through keys, with obvious active
states and more expressive character entrances and results.

## Solution

Refine the existing production app through subtraction and focused transitions.
Preserve the rave aesthetic, characters, solo workbench and battle presentation.
Home offers Single Player, Battle Mode (2 players), and Hall of Fame. Solo keeps
its game and gains streamlined naming/results. Battle becomes invitation-only,
with an explicit waiting screen, shared character selection, and open-ended
rematches with a temporary score. Implement directly; no image research,
throwaway apps or prototype approval stage is required.

## User Stories

1. As a player, I want every retained action reachable through visible keyboard controls, so that clicking is never required.
2. As a returning player, I want the approved rave style and game layout preserved, so that this feels like refinement of the same game.
3. As a player, I want three home options navigated with Up/Down and Enter, so that modes and rankings are easy to find.
4. As a player, I want Battle Mode labelled 2 players, so that its purpose is clear without an opponent submenu.
5. As a player, I want the top bar removed, so that duplicated branding and controls stop competing with the content.
6. As a player, I want smaller floating branding on subsequent screens, so that identity remains without a full header bar.
7. As a player, I want music and sounds enabled as part of the spectacle, so that I do not configure presentation before playing.
8. As a solo player, I want the selected avatar to enter the game and say its tagline during countdown, so that character choice feels connected to gameplay.
9. As a player, I want Officer K1:D6 and the new interlinked-cells tagline, so that this character has the intended identity.
10. As a player, I want challenges that work in the browser, so that worksheet navigation never unexpectedly changes browser tabs.
11. As a qualifying solo player, I want a major Hall of Fame celebration, so that reaching the ranking feels rewarding.
12. As a qualifier, I want three visibly active initials cells that automatically advance to country, so that the next action is obvious.
13. As a qualifier, I want to type a country prefix and choose a short matching list with keys, so that I avoid a long dropdown.
14. As a qualifier, I want a unique country match to complete automatically and remain correctable, so that convenience never traps a mistaken choice.
15. As a qualifier, I want Left/Right to revisit completed stages, so that I can fix initials or country before submitting.
16. As a qualifier, I want CONTINUE explicitly activated after fields are complete, so that selecting a country does not publish unexpectedly.
17. As a qualifier, I want Esc to skip public naming and go directly to my results, so that I can decline a public entry.
18. As a leaderboard viewer, I want only named entries, so that abandoned or skipped naming does not clutter or displace the board.
19. As a player, I want anonymous performance collection independent of public naming, so that benchmarks remain useful without accounts.
20. As a viewer, I want Hall of Fame to be a full page with a global subtitle, so that it feels like part of the app rather than a popup.
21. As a qualifier, I want my published row animated and highlighted, so that I can see where I landed.
22. As a viewer, I want Esc to close Hall of Fame to its origin, so that navigation is predictable.
23. As a solo player, I want score, compact stats, accomplishments, benchmarks and history in useful order, so that I can read my result without redundant explanations.
24. As a solo player, I want benchmarks expanded permanently and keyboard-operable category choices, so that comparison requires no clicks.
25. As a solo player, I want three recent rounds visible and older rounds expandable with R, so that useful history is immediately visible.
26. As a solo player, I want my avatar to celebrate beside my score and stay visible as I scroll, so that results retain personality.
27. As a solo player, I want Up/Down to scroll, Enter to replay and Esc to return home, so that I can continue with the keyboard.
28. As a battle host, I want one invitation screen and C to copy the link, so that sharing is the only setup task before a friend joins.
29. As a host, I want a visible three-minute deadline enforced by the service, so that dead invitations do not linger.
30. As a host, I want a keyboard copy fallback and a new-invitation action after expiry, so that blocked clipboard access or a no-show does not strand me.
31. As a guest, I want opening the invitation to join directly and announce my arrival, so that I do not repeat the host's menu journey.
32. As either friend, I want to see both live character highlights in distinct colours, so that selection feels shared.
33. As either friend, I want duplicate character choices allowed, so that exclusive locks do not complicate a cosmetic choice.
34. As either friend, I want confirmation to lock my character and move it into its fight position with its tagline, so that READY has a visible meaning.
35. As either friend, I want clear waiting/readiness blocks and an automatic shared countdown, so that no extra Start action is needed.
36. As either friend, I want my avatar and score always on the left, so that the arena reads consistently on both machines.
37. As a battling player, I want simple YOU/OPPONENT health labels and no Esc quit action, so that accidental keys do not forfeit a battle.
38. As a battling player, I want themed attacker catchphrases on five-clean impacts, so that special attacks sound like the selected character.
39. As a winner or loser, I want both characters and the round tally shown with expressive reactions, so that the outcome feels like a fighting game.
40. As either friend, I want ENTER RUN IT BACK and clear per-player readiness, so that another battle reuses the same connection and characters.
41. As either friend, I want a 0–0 tally that grows across rematches without a series target, so that the score reflects only battles we actually play.
42. As either friend, I want draws to leave the tally unchanged, so that no win is invented.
43. As a player, I want departures and service failures distinguished, so that only genuine opponent departure awards a win.
44. As either friend, I want Esc to leave from results, so that there is an intentional exit point between battles.

## Implementation Decisions

### Scope and navigation

- This is production implementation scope, not immediate deployment or a prototype task. Preserve existing release/configuration gates and Free-only hosting.
- Home order is SINGLE PLAYER, BATTLE MODE with smaller 2 players subtitle, HALL OF FAME. Up/Down changes selection; fresh Enter activates. Hall of Fame returns to the same selected menu item.
- Remove the top bar completely, including audio controls and old ranking shortcut controls. Keep the large home title/tagline; after home use a smaller consistent floating logo/tagline with reserved layout space, never overlapping inputs, health, score or scrolling content.
- Music and sounds are always enabled; ignore/remove saved mute preferences and their UI. Preserve music's countdown start, hidden/focus policy, results fade, browser gesture unlocking and failure fallback. Menus stay silent. No FX control or scene toggle.
- Keep established fresh-key, repeat/composition and held-key blocking. The Enter used to confirm country cannot also submit; the Enter used to close a flow cannot replay; ready confirmation cannot type into the first prompt.
- Remove faint bottom Esc Back captions on character selection. Solo selection still supports Esc to home; friend selection and active battle have no Esc exit action. Expired invitations, disconnected selection and results retain their explicitly specified exit actions.
- All retained secondary functionality, including benchmark category exploration and network retry/recovery, needs a discoverable keyboard route. Native keyboard-operable controls may remain where useful; no functionality may depend on clicking. Scope key handlers so typing, list selection, scrolling and global actions cannot conflict.

### Character identity and entrance

- Display name becomes Officer K1:D6. Fixed tagline is Cells interlinked within cells interlinked. K1:D6 is a valid range between reversed column corners; conventional normalized bounds are D1:K6. It is a character name, not a defined Excel name. Stable internal character identity can remain unchanged.
- Keep all eight appearances and core moves. Browsing selection no longer shows the tagline at page bottom.
- Owner correction after ticket02: confirmation removes all other avatars immediately; the selected card outline fades, then the avatar moves to viewport centre, performs an existing signature and speaks its single fixed tagline. This is a separate entrance screen before the countdown, replacing the rejected flight into the game sidebar. Do not randomize entrance dialogue.
- Solo entrance completes before a fresh full three-second countdown and full90seconds of gameplay. Music starts at countdown; the confirmation gesture unlocks audio during the silent entrance. Battle uses authoritative shared timing; entrance effects must not let one client start gameplay early or consume playable time. Use existing presentation/event clock boundaries rather than browser animation completion as combat authority.
- Keep avatars planar; no inversions exposing flat geometry. Reuse existing celebration clips; add only a small comical crying/subdued presentation if needed for results, rather than another whole animation-authoring project.

### Hall of Fame and qualifying-score entry

- Universal public heading is HALL OF FAME; board subtitle is Top 100 players globally. It remains a ranking of solo rounds, not unique identities. Do not change the underlying population to unique players despite the friendly subtitle.
- Qualification heading is YOU’RE IN THE HALL OF FAME. Naming copy: Congratulations! You’re among the top 100 EXCELRELOADED players globally. Leave your initials and country for the ranking board.
- Preserve major qualification celebration, existing bounded reveal and post-save row arrival/highlight. Replace LEAVE YOUR MARK, THREE LETTERS copy and ENTER THE TOP 100 action. Action is CONTINUE.
- Initials stage is active immediately. Render three cells as a single logical three-letter field, uppercase with the existing validation/blocklist. Completing three letters advances to country. Backspace corrects initials; returning to the completed field preserves value and permits replacement.
- Country is a typed, case-insensitive prefix search over the existing English display names and supported country-code allowlist. No free-form country is submitted. Empty query offers no huge list; more than five matches shows Keep typing to narrow the list. One through five matches shows a bounded list, no scrolling needed.
- Up/Down acts only on an available suggestion list; Enter chooses the highlighted country. A single remaining match selects automatically and advances to CONTINUE. Preserve the typed prefix for recovery. Backspace at CONTINUE after automatic selection reopens country editing without immediately reselecting the same unchanged query; further editing recomputes matches. Zero matches visibly asks for correction, never advances.
- Left/Right moves between initials, country and CONTINUE. Right advances only after the current stage is complete; Left preserves earlier values. Enter on a suggestion or automatic advance never publishes. Fresh Enter on CONTINUE submits once. Disable duplicate requests and preserve recoverable input after validation errors.
- Use editable combobox/listbox semantics and visible active suggestion/field states, drawing on W3C APG keyboard guidance. Explicit arcade stage navigation and Esc skip override its optional native text-arrow/Esc-dismiss conventions; avoid a half-native control with conflicting global handlers.
- Esc during editable naming skips naming/publication and goes directly to individual results, without opening Hall of Fame. No unnamed public entry. Qualification celebration retains its existing reveal; skip applies to naming rather than truncating the celebration.
- Anonymous round summaries and local history remain independently recorded under current rules even when naming is skipped. Do not retain a skipped entry as a public rank. Candidates must not evict named board rows before successful naming. Keep eligibility/candidate state bounded and capability-authorized; recheck rank atomically on publication, use existing deterministic tie rules, and return a current named board. Concurrent naming, displaced candidates and expired/revoked eligibility require honest keyboard recovery, not an invented insertion.
- The existing submission currently inserts/prunes leaderboard rows before naming. Refactor this boundary rather than hiding null names solely in rendering. Prefer existing accepted-token candidate data and narrow atomic publication changes; add a migration only if necessary. Preserve existing named records, moderation and anonymous summaries; never roll back D1 data. Legacy unnamed rows must not remain publicly visible or reserve places.
- Hall of Fame is a full page, not a dialog/popup, both from home and after naming. Preserve prominent top ten and compact remaining ninety, existing ordering and saved-row highlighting.
- Remove Current rules, Submitted rounds and the explanatory text from Repeated rounds may onward. Close uses Esc only; Enter does not close. Use small corner ESC · CLOSE text or a subtle thin blue outline, with no thick white focus-like box. Choose a restrained treatment directly; no prototype phase.
- Esc from a published qualification board returns to individual results. Esc from home-opened board returns to home. Preserve keyboard loading/error/retry/return routes and local play when services fail.

### Individual solo results

- Keep total-score explosion/count-up presentation and final score styling. Beside it, show the avatar without name/tagline. Celebrate once using an existing move, then small idle dance; keep the avatar visible at the side as results scroll, without covering content or repeating large attacks.
- Content order: total score; compact COMPLETED/BEST STREAK/MISSES/TIMED OUT; accomplishments; permanently open performance benchmarks; personal best and recent rounds.
- Accomplishments use the current Shared score accepted text scale/style, rather than their current massive box. Preserve earned names, amounts, repeats and totals; do not alter scoring or add the bonus twice. Remove redundant metadata/explanations where the earned name and amount suffice.
- Remove Shared score accepted, Back to character selection, avatar name/tagline, history count and browser-storage explanations. Reuse the existing accomplishments-box treatment for personal best/recent history.
- Show the latest three eligible local rounds immediately in the existing row style (or all if fewer). R expands/collapses only older rounds underneath; no duplicate rows or round count beside RECENT ROUNDS. Keep personal-best detection and history bounds/cohorts.
- Benchmarks load once on results presentation, remain open and cannot collapse. Preserve actual distributions, quintiles, metrics and no-exposure/low-sample honesty. Remove cohort strings, technical method prose, repeated-round caveats and repeated Submitted rounds wording from the product display; retain concise metric/unit, player placement and unavailable/building states. Keep detailed methodology in supporting documentation.
- Category exploration remains available through a focused keyboard-operable selector; keep Up/Down for page scroll outside such an active control and show how to focus/leave it. Retry actions must also work with keys. No polling or request-time aggregate rebuilding.
- Up/Down scrolls results; R toggles older rounds; Enter PLAY AGAIN returns to solo selection; Esc BACK TO TITLE returns home. Gate actions during existing unskippable reveal/qualification and block carried-over keys. Hall of Fame access is through home, not a new L shortcut or top-bar control.

### Friend-only battle setup

- Remove computer-opponent entry and its unused CPU-only path, plus all opponent/format/best-of menus and controls. Retain the shared combat engine and battle renderer, even if currently named after computer mode; do not duplicate rendering to remove a label.
- Home Battle Mode creates an invitation and opens AWAITING CHALLENGER. Show Share this link with your opponent, the link, 3:00 countdown, and C copy key artwork. Copy is the only normal action on the live waiting screen; no clickable copy button.
- C uses clipboard write from that user gesture and confirms COPIED! briefly. If blocked, select the read-only link and show PRESS CTRL+C TO COPY. Preserve Ctrl+C native handling while that fallback is active; C handling must not intercept the chord or require a mouse.
- Three-minute invitation expiry is server-enforced using an authoritative creation/expiry timestamp, including join races, reload/clock drift and alarm cleanup. A displayed zero cannot coexist with a joinable dead invitation. Expiry applies to unjoined invitations; joined rooms keep existing bounded idle/max lifetimes. Cull unused links/capabilities early without changing hosting quotas or adding a background polling service.
- No-show screen: CHALLENGER NO-SHOW, Enter NEW INVITATION, Esc BACK TO TITLE. Enter creates a new room/link/timer and retires the old invitation; rate/cap errors provide a keyboard exit instead of looping creation.
- Opening a valid invitation joins directly. Announce PLAYER 2 HAS JOINED before shared selection. Handle expired/full/unavailable invitations without dead ends.
- Host starts highlighting Max Cells; guest Officer K1:D6. Both see the shared grid. Own highlight yellow, opponent cyan; if both highlight one card, show both clearly. Duplicate choices are legal; retain alternate costume treatment in battle.
- Reuse bounded sequenced configuration messages for live highlights; each seat edits only its own selection. No exclusive locks, raw input streams or noisy frame broadcasts.
- Fresh Enter locks the character, speaks its fixed tagline and moves it into the top arena position. Local character is always left, rival right. Rival avatar appears in position when that rival confirms. Keep the roster visible after lock-in, with the local box locked and rival highlight moving live. Ready player sees CHALLENGER SELECTING…; unready player sees ENTER TO LOCK IN. Give the title, roster and bottom prompt clear white space. Once both are locked and entrances complete, shared countdown starts automatically.
- Ready is committed once; no change-selection/unready route is added after confirmation. Remove Esc on this screen. Reconnection restores authoritative selection/readiness without replaying gameplay or stale inputs.
- Confirmed departure in selection, after existing reconnect grace, shows CHALLENGER CLOCKED OUT and Enter BACK TO TITLE. No substitute friend, public lobby or bot.

### Battle, results and rematches

- Preserve shared challenges, independent progression, authority/damage, projectiles, per-move special extensions, contact numbers, miss X, six-row tracker, and terminal KO/draw choreography. Health descriptors become YOU / OPPONENT.
- Active battle has no Esc quit action or prompt. Navigation/closing the page follows existing disconnect policies. Gameplay time never pauses; no browser visibility-policy redesign or hidden-effect backlog.
- Each five-clean special chooses an attacker-specific gameplay catchphrase without immediate repeats, using independent cosmetic randomness. Display over the defender at impact; both clients must resolve the same authored line for an attack, not reroll on rendering/snapshots. Preserve signature/projectile pairing. Fixed taglines remain entrance-only. Solo catchphrase cadence and solo award callouts stay unchanged.
- Replace best-of/series target with connection-scoped round tally, initially 0–0. Each settled non-draw battle increments one side exactly once, including after reconnect. Tally survives rematches on the same connection; no saved lifetime/series record or extra series-win counter.
- Results retain local-left/rival-right avatars and scores with prominent ROUNDS SCORE between them. Winner celebrates; loser cries comically. Preserve terminal charge/ejection before results; restore loser into the results composition afterwards, rather than removing KO spectacle.
- Both get ENTER · RUN IT BACK. Confirmation displays READY! and waits visibly for the rival (AWAITING CHALLENGER…). Both confirmations reuse seats, characters and connection, reset health/clean progress and readiness, increment battle generation, and supply a fresh shared deck/countdown. No character/format selection between rematches.
- Esc from results leaves connection and returns home. Rival sees CHALLENGER CLOCKED OUT, completed score preserved, rematch disabled and ESC · BACK TO TITLE.
- Draw keeps centre collision/bounce, then subdued/puzzled avatars and DRAW — RUN IT BACK. Tally unchanged; fresh rematch requires both confirmations.
- Keep existing ten-second reconnect grace and silent-transport detection. Confirmed departure during battle freezes only departed seat; remaining player finishes existing battle and then receives the win/departure result. Count that completed battle once; no unplayed wins or series-forfeit concept. Between battles do not invent a battle. Both gone purges without winner. Service/quota failure is not departure; no fabricated winner, and already completed results remain intact.
- Existing live-room persistence and older clients need explicit version compatibility handling when series/format protocol changes. Migrate narrowly or reject incompatible rooms with a clear return path; never silently interpret stale format/ready/progress claims under new rules. Preserve seat capabilities, sequence/battle-generation guards, Free bindings and resource caps.

### Browser shortcut conflict

- Inspect Ctrl+PageUp/PageDown worksheet-navigation prompts and all variants/run references. Keep them only if a small change can reliably prevent native Chrome/Edge tab switching in supported play. A preventDefault call alone or mocked key test is not evidence of reliable native interception; current owner report demonstrates failure.
- Default implementation outcome is remove the affected catalogue entry/variants and run/headline/fixture references unless established evidence supports the cheap fix. Do not replace with another browser-reserved shortcut or launch a browser-interception subsystem.
- When removing, update catalogue counts, sampling/run validity, content version and server validation compatibility together. Preserve scoring rules, history cohort separation and existing stored scores; explain any new-cohort history/benchmark population rather than mixing incompatible content. No agent browser investigation required. Owner implementation override: old shared scores are test data to wipe later; retain existing cleanup policy without adding preservation/migration machinery. Do not perform the wipe in this ticket.

## Testing Decisions

- Keep checks cheap. Proposed split: existing event/clock and request/message tests, TypeScript, root/prefix builds and asset/repo audits; owner checks final keyboard/visual/audio flow in a normal full-screen browser. No prototype gate or steep manual QA matrix. Verification question sent asynchronously; response pending at spec creation.
- Prefer observable transitions at existing boundaries: session reducer for menus/selection/countdown/replay; qualification reducer and a small pure keyboard naming-state boundary if needed; friend setup/authoritative room messages for selection, expiry, tally, departure and rematch; battle-presentation event/clock seam for attack speech/contact and finality. Avoid test-only access to private UI state or duplicating state logic just to test it.
- Existing tests for session and qualification flows, battle rooms/friend setup/presentation, shared-results requests and production-SQL results handling are prior art. Extend them for actual new risks, not cosmetic string snapshots.
- Key assertions: held/repeated Enter cannot cross stages; one country auto-select can be corrected; incomplete fields cannot advance/submit; Esc skip cannot publish/show board/replay; stale naming/ready promises cannot hijack a later screen; unnamed candidates cannot displace named entries; simultaneous publication preserves top100 ordering; anonymous summaries survive skip.
- Check authoritative three-minute boundary/late join, fresh invitation retirement, live highlights/defaults/duplicate choice, both-ready countdown, stale battle claims, idempotent tally, draw/no increment, reconnect, both-ready rematch, departure versus service failure.
- Test catchphrase association/repeat prevention and contact timing through presentation snapshots without frame/screenshot tests. Preserve existing KO/launch timing tests and combat tests. Exercise keyboard history/benchmark actions at a suitable pure flow seam only if logic is nontrivial; visual positioning/copy needs no implementation-mirroring tests.
- If catalogue changes, check valid themed runs, bag sampling and version/cohort/request validation; no unsupported shortcut may remain sampled.
- Run relevant focused checks as work lands, then the established release checks once the integrated change is ready. Browser appearance, dancing/crying and keyboard ergonomics remain owner feedback, not claimed automated evidence.

## Out of Scope

- Prototype/image-generation phase, broad art redesign, new cast, new general move library or gameplay workbench redesign.
- Computer opponents, difficulty, matchmaking/lobbies, bot takeover, exclusive character locks, spectators/chat/accounts, permanent battle history or global battle rankings.
- Best-of formats, series victories, format controls or changing characters between rematches.
- New scoring systems, battle health RNG, solo multipliers, benchmark science changes, unique-player enforcement or raw-key collection.
- Audio/FX toggles, pause, manual background selection, half-screen/mobile QA, agent browser automation or load-testing projects.
- Provider provisioning, paid upgrades, resource-binding removal, D1 rollback or secret inspection. Production publication remains the existing checked-release workflow.

## Further Notes

- Latest direction explicitly cancels prototype-first planning. Earlier scratch wording is historical, not an extra approval gate.
- This replaces the earlier mandatory healthy naming/Enter-to-close policy, computer/best-of battle flow, 30-minute unused invitation lifetime, audio preferences and large header. Record supersession with a new focused ADR and keep existing accepted history intact.
- Hall of Fame is vocabulary; implementation details belong here, not in the glossary. Existing Battle series and Series forfeit glossary terms describe legacy runtime until the new flow lands.
- W3C reference reviewed: https://www.w3.org/WAI/ARIA/apg/patterns/combobox/ . It supports listbox navigation, Enter acceptance, editable recovery and automatic suggestions. The arcade's agreed stage arrows, unique-match auto-advance and Esc skip are explicit product choices rather than claims of exact APG-default behaviour.
- Copy and animation duration choices not numerically agreed should reuse established timing/style rather than add configuration. Readability and clear stage focus take priority over additional instructional prose.
