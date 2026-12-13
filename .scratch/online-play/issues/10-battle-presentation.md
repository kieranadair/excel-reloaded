# Choose the battle presentation

Labels: wayfinder:prototype
Parent: [Public launch, anonymous results and battle mode](../map.md)
State: Closed
Status: ready-for-human
Assignee: /root
Blocked by: [Choose the battle experience](04-battle-experience.md)
Completion: recorded 2026-12-13

## Question

Which layout and animation approach makes battle spectacular while keeping
the player's sheet/input readable? Reuse existing celebrations/health bars,
or introduce battle-specific moves and presentation?

## Prototype brief — user Q30/Q32

Build a few options in a throwaway app, using existing assets and simulated
battle events, without a multiplayer backend or changes to the production game.
Local player always left, opponent right. Demonstrate secondary palettes for
same-character opponents; each character ultimately needs an alternate palette.
Compare reuse of existing animations with a distinct battle presentation.
Keep current full-screen keyboard-game conventions. Include clear shared-deck
progress indication without assuming an opponent sheet is needed.

User judges the prototype; cheap automated checks only, no agent browser QA.
Temporary files belong in ignored .tmp/; preserve decisions and references in
this ticket. Hosting/access follows the preview rules and user preference.

## Prototype available — 2026-12-13

Awaiting user verdict; no visual choice accepted yet.
Branch prototype/battle-presentation, commit b41aa01. Never merge directly.
Source: .tmp/battle-prototype/ on that branch; RUN.txt has run/build controls.
Main keeps no prototype source. Local ignored working copy has built dist/.

Three structural options, ?variant=A/B/C:
A: arena above side-by-side sheet and input.
B: fighters flank a central stacked workbench.
C: side-by-side workbench above a lower arena.

All use existing ArcadeAvatar/ArcadeBackdrop assets. Local player always left;
all eight selectable, mirror switch shows equipment/clothing recolours while
preserving human skin colours. Existing moves versus added battle projectiles,
impacts and damage numbers can be switched independently of layout. The added
battle treatment reuses existing rig moves; it does not claim new authored
combat choreography. All hits/health/positions are simulated, not networked.

Preview port 3000, hosted personal environment URL:
https://790c20c046988191b2562d3d0164eda4--3000--preview.chatgpt.site/
Temporary server; access requires environment ownership and a running machine.
Checks: prototype TypeScript and Vite production build passed; HTTP HTML
response checked. No agent browser checks. User appearance/ergonomics pending.

## Iteration — right-hand battle panel, 2026-12-13

User rejected B and C; removed them from the current prototype. Keep A for
comparison and add D: retain the two-column sheet/input workbench on the left,
with an A-style arena/health display in a separate panel on its right.
D is now default (?variant=D), A/D switch with arrows. Both fighters remain
in the right-hand panel, local left and rival right. Same effects/palette controls.
Branch prototype/battle-presentation now at 0c79201 (pushed); earlier layouts
remain in Git history only. TypeScript, build and served HTML checks passed.
No user verdict on D yet; live game unchanged.

## Iteration — A with shared-pattern trackers, 2026-12-13

User rejected D. Remove it; retain A's top half unchanged. Bottom sheet/input
should mirror the solo widths/positions, with a shared-pattern tracker in the
remaining sidebar space. Prototype now uses solo's 1:.98 sheet/input ratio,
18–24px internal gap, 260–350px sidebar and 28–38px outer gap.
Compare three tracker styles on the otherwise identical A layout:
A1 shared checklist, A2 parallel progress lanes, A3 challenge timeline.
Each shows the same numbered challenge order and independent completed/current
markers per player. Demo hits advance the corresponding player's tracker.
Default ?variant=A1; arrows cycle trackers. Existing effect/palette controls
remain. D source is retained only in branch history.
Prototype branch at 24f8035, pushed. TypeScript/build/served HTML checks pass;
user verdict pending, no browser checks or live game changes.

## Iteration — simplified A and bounded checklist, 2026-12-13

User prefers shared checklist (A1); discard A2/A3. Requested removals applied
in prototype: bottom hit-status line, tiny challenge line under health bars,
THEMED RUN indicator in input, character captions below both avatars, and
Same Deck below VS. Health labels still identify players/characters. Avatars
enlarged within existing arena. Hit callouts now appear over the target only
occasionally (every sixth simulated completion), not each turn.

Checklist has six fixed grid rows and no scroll container. It follows local
position: three prior/current/two upcoming after enough progress. During the
opening it starts at challenge one. Signed RIVAL +n/-n reports difference
from local position, with an above/below-list cue when rival is outside the
window. Two gap-demo controls simulate rival +10/-10 without needing a long
match. No global rule changes inferred from removal of prototype run graphic.

Current branch prototype/battle-presentation d85b5b2, pushed. TypeScript,
build and served HTML passed; visual confirmation of this refinement pending.

## Inline rival gap correction — 2026-12-13

User rejects the separate gap section. Remove it. If rival is outside the
visible window, replace their topmost cell with -n (behind), or bottommost
cell with +n (ahead). Number remains relative to local current position.
Other rows retain ticks/current markers; tracker still never scrolls.
Branch prototype/battle-presentation 9ad979b pushed. TypeScript/build/HTTP
HTML checks pass; latest appearance awaits user feedback.

## Tracker header and battle callouts — 2026-12-13

User removes SAME ORDER / INDEPENDENT PROGRESS subtitle; legend moves from
bottom directly below PATTERNS. Top points/multiplier display removed from
battle demo. Battle-specific occasional hit lines replace solo FORMULA FRENZY:
CELL STRIKE, GRID BREAKER, RANGE RUPTURE, DIRECT HIT, CRITICAL CELL,
FULL SHEET FORCE. Random selection every sixth simulated completion; still
over the target rather than an always-visible status line. Copy is proposed
for user evaluation, not approval of final production announcer catalogue.

User suggests battles may be about opponent wins/losses and excluded from
global points boards; this revisits earlier eligibility, still tentative.
Track in Compare scores across solo durations and battles, not a silent final
change to leaderboard policy. No win/loss storage added in prototype.
Current prototype ecfd56e pushed. TypeScript/build/HTTP checks pass.

## Five-clean battle specials — 2026-12-13

User likes current presentation and requests 15 random battle lines. They
propose character specials/messages every five consecutive clean challenges,
with a five-segment streak bar under each health bar (left/right aligned).
Prototype now implements that battle cadence, replacing the every-sixth-hit
callouts and manual special trigger. One segment per clean full challenge;
5/10/15/etc trigger a random signature and message, avoiding each player's
immediately previous signature/message. Miss resets own streak; receiving a
hit never resets it. A fifth segment stays visibly full at a threshold until
the next completion starts the next group, or a miss clears it.
Production timeout reset follows existing clean-streak rule; this presentation
prototype has simulated completions/misses, no actual prompt timeout clock.
Solo special thresholds are unchanged. Do not infer battle multiplier or ring
damage policy changes beyond this presentation trigger; specify them later.

Callout pool: CELL STRIKE, GRID BREAKER, RANGE RUPTURE, DIRECT HIT,
CRITICAL CELL, FULL SHEET FORCE, ABSOLUTE IMPACT, REFERENCE WRECKER,
PIVOT PUNCH, ARRAY ASSAULT, COLUMN CRUSHER, ROW REAPER, SHEET SHATTER,
HARD RECALC, WORKBOOK WALLOP. Final copy awaits user feedback.

Controls: Enter/H clean completion for you/rival; X/J miss. D stops auto demo
so five-completion and reset behaviour can be judged quickly. No browser QA.
Prototype 749301c pushed. TypeScript/build/served HTML checks passed.

## Contact-timed specials, no defender recoil — 2026-12-13

User requests extending special moves into a clear hit rather than firing the
ordinary projectile; popup should appear at contact. They explicitly reject
additional defender recoil because it could confuse simultaneous attacks.
Prototype now extends each existing signature with 2.4s approach/contact/return
travel. No special projectile; only damage number and message at 1.0s contact.
Incoming hits preserve the defender's own animation (normal and special).
Each player's special presentation is retained independently; ordinary hits
do not replace it. Own incorrect-input miss reaction remains distinct.
Contact is cosmetic; accepted health/KO ordering is unchanged. No authored
new character geometry or final battle choreography has been approved.
TypeScript/build/served HTML pass; visual confirmation pending.
Prototype branch f632b2a pushed.

## Correction — extend effects, never cross avatars, 2026-12-13

User rejects travelling avatars: preserve each original solo signature in its
own side and extend its effect as a spectacular projectile that crosses and
hits the rival. This supersedes the previous approach/contact/return wrapper.
Examples requested: shockwaves, larger blasts, an expanding net/cage based
on the move being performed. No defender recoil remains required.

Prototype now maps all 48 signatures (including original Max) to extensions
using the actual authored descriptions in character.ts and character_art
cast.py/power.py. There are 22 effect shapes with per-signature launch offsets:
grid cage for RoboCopy Grid Lockdown, blade crescents for Luke sweeps, scanner
beam and card fan for Rhea, sound rings/cable arcs/keyboards for Zero, clone
swarm and force pulse for Nia, checker/exhaust blasts for Racer, cards/diamonds/
shield/chart gadgets for 0.07. Max gets cell/arc/sound/floor/checker/pulse effects.
Each travels 800ms after its own launch offset; damage and message start on
arrival. Avatars retain native local motion only. Opposing extensions are
independent, neither recoils the defender nor cancels their animation.

Move selector and Preview special sample directly; Both specials previews
overlap without changing progress/health. Five-clean triggers still work.
Branch prototype/battle-presentation 91dc2f0 pushed. TypeScript/build/HTTP
checks passed, no browser QA. User review pending; live game unchanged.

## Resolution comment — owner approval, 2026-12-13

User: "This is great" and "Multiplayer is approved." The final A checklist
layout, original-signature projectile extensions, 15 callouts, repeating-five
bars and no defender recoil are accepted. Durable policy: ADR0013. Prototype
source is retained at 91dc2f0 on prototype/battle-presentation; never merge it.
Approval covers this prototype/presentation, not unresolved records, bot,
network/service provisioning or overall specification decisions. Live release35
is unchanged. Owner also adds solo five-clean fixed bonuses for next app round;
ADR0012 and Choose the solo five-clean bonus amount and accounting capture it.
Stop for context compaction; next decision is battle versus solo records.
