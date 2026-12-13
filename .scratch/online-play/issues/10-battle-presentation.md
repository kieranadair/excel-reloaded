# Choose the battle presentation

Labels: wayfinder:prototype
Parent: [Public launch, anonymous results and battle mode](../map.md)
State: Open
Status: ready-for-human
Assignee: /root
Blocked by: [Choose the battle experience](04-battle-experience.md)
Completion: Not recorded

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
