# 18: Deliver interchangeable rave backgrounds

**What to build:** A player sees distinctive trippy background scenes that respond to successes and combos while the sheet and input hints remain readable.

**Blocked by:** 11: Play a complete round with chords.

**Status:** ready-for-human

Spec: [Excel arcade — solo first release](../spec.md).

- [x] Implement a replaceable background preset/event interface separate from game rules. Source suitable licensed effects or independently implement procedural patterns in the agreed style.
- [x] Include a liquid-distortion treatment and a geometric/demoscene treatment guided by the directly viewed stills: bright curved trails, red-white line fans, tiled shaded shapes on acid yellow and neon raster bands. These are style references, not a requirement to copy footage.
- [x] Choose a practical initial preset set within this slice, with capability to replace/add scenes. Completion/streak/run events can pulse intensity, colour or switch presets; input timing stays independent of visuals/music.
- [x] Keep foreground sheet/keys/score crisp and undistorted, retain compact side spacing and avoid horizontal overflow in narrow windows.
- [x] If adapting Liquid Shape Distortions, preserve MIT notices and review any separately bundled snippet/dependency licenses; do not import the art editor/export/analytics stack. Use HYPERPOP as aesthetic inspiration without implicitly adopting its AGPL theme code.
- [x] Reduced FX calms or stops background motion; provide a low-cost fallback and cap render density/complexity so gameplay remains responsive.
- [x] User check representative responsiveness/smoothness, reduced FX and static public scene loading. Build and fixed render budgets verified; supported preview service failed socket bind, so live frame cost/visual checks remain pending.

## Implementation

Four independently authored procedural scenes, replaceable renderer registry and completion/milestone event interface, Scene control, static Reduced FX, pause/hidden freeze and CSS fallback implemented in `6bc4a52`. Technical checks/reviews and focused user pass criteria: `../implementation-18.json`. No external visual source code adopted; research notices preserved.

## User rejection and revised workflow

Not accepted (2026-12-10): visuals feel like a boring retro disco rather than a rave, and one surface appeared static on correct completion. Passing technical reviews did not establish visual acceptance.

- [x] Iterate on standalone moving pattern studies in chat, informed by90s acid-house/rave design, before game integration. Initial alternatives: `../design/rave-studies.html`.
- [x] Obtain user direction on the pattern set before replacing production scenes.
- [x] Every correct completed prompt must visibly transform the active surface, including all presets.
- [x] Retain manual scene switching and add automatic switching every20 seconds. Intended default: count active play time and freeze with pause; do not tie rotation to music beats.
- [x] Repeat focused user visual acceptance before advancing to ticket20.

Production remains on public version12 while studies are reviewed. No game changes or deployment in this visual-study turn.

Design feedback: user likes first study options1 (Pressure tunnel) and4 (Broken transmission); likes3 with the eye removed. Requested sound-monitor-like rave lines. New alternatives in `../design/rave-signal-studies.html`; preferences recorded in `../design/rave-study-feedback.json`. Still outside game; no deployment.

Further feedback: user likes signal-study1 Acid rays and3 Phase machine;4 Waveform terrain nearly right but needs more rave/futuristic colours. New colour/perspective options in `../design/rave-terrain-colours.html`; research observations/limits in `../research/rave-terrain-colour-research.json`. Earlier Pressure tunnel/Broken transmission keepers retained.

Terrain decision: Spectral canyon (option4) is the clear winner; discard the other3 terrain variants from active selection. Historical studies remain reference-only. User requests stronger DDR excitement/flash, animated yellow pattern and ongoing rave/Tetris/video research. Next options: `../design/rave-arcade-studies.html` (Yellow rush, Laser drive, Prism storm). Research/limits: `../research/rave-arcade-motion-research.json`. Production unchanged.

Arcade-study feedback: user likes1 Yellow rush and2 Laser drive; preserve their motion but update colours toward futuristic rave. Reformat3 Prism storm: retain the action spiral, make it louder with sharper, more chaotic shapes. Revised standalone study `../design/rave-arcade-refinements.html`: Ion rush, Hyperdrive, Shard riot. No game integration/deployment.

User rejected latest colour/shard studies as still too twee and supplied9collages/prints of rave reference work. New flyer-led reset: dense fractals, surreal early-CG checker-grid landscapes, fluorescent black/green optical printing with rough texture. New options `../design/rave-flyer-studies.html`; observations/limits in `../research/user-flyer-visual-reset.json`. Previous favourable feedback is historical, not approval of the latest palette revisions. No integration/deployment.

User says all3flyer-led studies are much stronger and wants all retained, plus5more in the same style. Original3remain unchanged. Added `../design/rave-flyer-expansion.html`: Seahorse spiral, Chrome eclipse, Hardcore cut-up, Psychotropic ink, Sonic engraving. Keep all8; original3selected, new5await feedback. Evidence/limits: `../research/rave-flyer-expansion.json`. Production unchanged.

User confirms “Yes to all”5flyer-expansion studies and asks for master list. Canonical list `../design/pattern-master-list.json` contains13selected complete patterns plus3partial likes (Yellow rush/Laser drive motion, Prism storm action spiral) whose later revisions were not accepted. All8flyer-led studies now explicitly selected. No integration request inferred.

## Ten-pattern integration — superseding user instruction

User explicitly asked to select10around Fractal overdose,Acid xerox,Seahorse spiral,Psychotropic ink and Chrome eclipse, expanding the same style with rotating colours and consistent pattern identity. Integrated the8flyer-led choices plus Pressure tunnel and Spectral canyon. Shared7palettes; Chrome uses those same families.20-second active-play automatic rotation plus manual selection; every completion deforms current pattern, milestones intensify without extra switches. Worker isolates heavy raster work; fixed budgets/coalescing/reducedFX/fallback.

Implementation and checks in `../implementation-18.json`; rejectedfirstpass evidence retained in `../implementation-18-first-pass.json`. Prior do-not-integrate instructions superseded by latestexplicitrequest. User acceptance of the integrated set is pending; nextlayout20onlywhenasked.

## User acceptance — public version13

2026-12-10: “This works really well. ALl pass.” All listed final integrated playtest criteria passed. Ticket18 implementation and user review complete. Next20layout refinement when requested, then19focused final checks. This supersedes earlier pending/rejected background states, which remain historical evidence.
