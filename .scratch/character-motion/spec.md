# Articulated rave characters

Type: feature specification
Status: ready-for-agent
Completion: tickets01–03 approved; ticket04 implemented, integrated acceptance pending
User acceptance: discovery decisions Q1–Q5 confirmed; /to-spec requested; lightweight verification split approved 2026-12-12
Blockers: appearance and movement approval gates before production integration

## Problem Statement

The seven additional characters have strong concepts but switch between
illustrated poses in a way that feels strange during play. Their whole-image
movement lacks the articulated quality of Max Cells, whose dancing fits the
game's rave aesthetic. Detailed rendering is less valuable than coherent,
expressive movement and recognisable character references.

## Solution

Redesign the seven additional characters as chunky articulated block figures
using Max's proportions and movement quality as the benchmark. Keep Max
unchanged. Preserve the diverse cast, names, themes, personalities and six
signature concepts per character, while expressing them through dancing.
Use the same redesigned figures in character selection and gameplay.

Approve appearance through previews in chat, then approve dancing through
motion previews in chat, before integration. Do not build a temporary site.

## User Stories

1. As a player, I want characters whose limbs move, so that celebrations feel like performances rather than changing pictures.
2. As a player, I want chunky figures that belong beside Max, so that the cast shares a coherent arcade style.
3. As a player, I want Max's existing appearance and movements retained, so that the successful reference is preserved.
4. As a player, I want each reference recognisable from its silhouette, costume and accessories, so that simpler rendering retains the concept.
5. As a player, I want distinct skin tones, hair and character silhouettes, so that the cast retains its diverse identities.
6. As a player, I want simple faces and bold rave colours, so that characters remain legible at gameplay size.
7. As a player, I want the selected figure to match the figure in the round, so that character choice sets the right expectation.
8. As a player, I want rhythmic steps, bounces and arm movements, so that the characters feel like they are dancing.
9. As a player, I want themed gestures woven into dancing, so that a spy, hacker and robot each have personality.
10. As a player, I want varied ordinary reactions, so that correct inputs and completions remain lively.
11. As a player, I want six distinct signature concepts for each character, so that multiplier increases retain their variety.
12. As a player, I want existing signature triggers and random variation retained, so that the visual redesign preserves the reward rhythm.
13. As a player, I want limbs, clothing and props to belong to the moving figure, so that accessories do not look pasted over disconnected poses.
14. As a player, I want misses and idle states to fit the same visual style, so that movement remains coherent between celebrations.
15. As a player, I want character animation to freeze and resume with the game, so that pausing does not lose the performance.
16. As a player, I want character choice to remain cosmetic, so that no appearance changes difficulty or scoring.
17. As a reviewer, I want a full-cast appearance preview in chat, so that I can assess diversity, silhouettes and theme fidelity together.
18. As a reviewer, I want representative motion previews beside Max, so that I can judge the actual movement before a full rollout.
19. As a reviewer, I want appearance approval before movement approval and integration, so that feedback arrives before production work is committed.
20. As a reviewer, I want cheap automated checks and a light final play-through, so that verification stays proportionate to a presentation change.

## Implementation Decisions

### Cast and visual language

Keep the existing eight identities and reference themes:

| Character | Identity and reference cues to retain |
| --- | --- |
| Max Cells | Original abstract figure; unchanged appearance and motion |
| Rhea Decksheet | Black woman; Blade Runner inspired coat, collar and scanner |
| RoboCopy | Robot; armour, mechanical silhouette and visor |
| Luke Cellwalker | Middle Eastern man; space-opera robes and glowing data blade |
| Zero Cell | East Asian nonbinary hacker; distinctive hair, headphones and keyboard cues |
| Nia Array | South Asian woman; Matrix inspired long coat and glasses |
| Sheet Racer | Latino man; racing suit and helmet cues |
| 0.08 | East Asian woman spy; sharp tailoring and gadget accessories |

Use Max-like chunky proportions, simple faces, hard-edged block shapes and
bold colours. Add selective detail for hair, skin tones, coats and signature
accessories. Recognition comes from a combination of silhouette, palette,
clothing and props rather than facial precision or actor likeness. The cast
must not become seven palette swaps of Max. Names and taglines stay intact.

### Articulated rendering

Replace event-selected flat pose images for the seven characters with
separately movable body parts. A reusable articulated figure structure with
character-specific shapes and accessories is the preferred approach.
Keep the original Max figure and choreography intact rather than forcing
him through a replacement that subtly changes his movement.

Modify the character figure renderer and limb choreography while retaining
the existing reaction controller, character identities and presentation
events. Share redesigned figure definitions between selection and gameplay.
Do not introduce a separate selection illustration that overpromises detail.
Use bundled rendering assets and code; preserve portable static hosting.

### Dance and reaction behaviour

Treat dance as the underlying movement vocabulary: rhythmic weight shifts,
steps, bounces, arm swings and expressive body motion. Theme-specific moves
should feel like dance flourishes, with props and clothing participating.
User refinement after proof01: make these super exaggerated blends of dance
and fighting-game moves, inspired by Battle Royale/Tekken-style energy.
Each signature should chain wind-ups, strikes, kicks/leaps and finishes.
Keep full-width figures; no edge-on flattening or mirrored inversion.
Further user refinement after proof02: moves must be functionally distinct,
with explosions, fading offscreen projectiles, power attacks, higher flips,
spins, punches and kicks. Full in-plane flips/spins are now requested;
avoid fake 3D rotations that compress the figure edge-on. Do not give every
signature the same wind-up/strike/kick structure. Use distinct trajectories
and outcomes, retaining each theme. Proof03 proposes two-second cosmetic
performances; gameplay clocks and scoring remain unchanged.
Whole-body travel and visual effects can support the dance, but cannot
substitute for visible articulation. Avoid abrupt switches between completed
illustrations. No new music beat-detection or synchronisation system is required.

Retain the six existing signature concepts per character. Reinterpret their
execution as dancing rather than replacing the concept list or rebuilding
the reward mechanic. For example, a scanner gesture can accompany a body
rock, and a coat turn can be part of a dance spin. These examples establish
direction; exact choreography remains subject to movement approval.

Keep existing idle, correct-input, success, miss and milestone events,
signature selection on multiplier increases, cosmetic randomness and
repeat avoidance. Preserve captions, catchphrase cadence, points, effects
and themed-run feedback. Keep pause/focus freezing and event-based animation
restart behaviour. No gameplay, scoring, timing or sampling changes.

### Approval sequence

1. Show the complete proposed cast together in chat, with Max as the style
   reference. Resolve appearance approval before producing the full movement
   set. Review identity range and recognisable themes across the ensemble.
2. Preview representative dancing in chat, starting with Nia and Rhea beside
   Max as discussed. Use actual articulated motion output when judging motion;
   static concept art is appearance evidence only. Chat-compatible animation
   or linked short clips are acceptable; no mini site or agent browser QA.
3. Approve the remaining characters' move execution before their integration.
   Group previews efficiently; do not interpret appearance approval as blanket
   movement approval. Preserve six signature concepts per character.
4. Integrate approved figures into selection and gameplay, then request a
   light user play-through of the changed presentation.

Retain source, approval and choreography records for adopted art. Preserve
existing art/evidence until replacement acceptance; then remove unused runtime
atlases and atlas-only checks after extracting durable records. Update asset
checks to the actual adopted representation rather than retaining obsolete
PNG requirements. This is a focused character cleanup, not general repo cleanup.

## Testing Decisions

The user approved lightweight checks: existing character-reaction tests,
TypeScript, build and relevant asset checks; user approval of appearance and
dancing in chat followed by a light integrated play-through.

Prefer the existing reaction-observation seam, exercised from public round
state transitions. It already covers multiplier-triggered signatures, varied
basic reactions, repeat history and independence from gameplay randomness.
Retain this coverage and add focused assertions only if observable behaviour
changes. Do not test private SVG structure, specific CSS transforms or every
authored coordinate, and do not invent a new broad testing seam for a visual
redesign. Automated checks cannot establish dance quality or recognisability.

Use cheap type/build checks to catch rendering and bundle errors. Apply only
asset checks relevant to the final representation, including missing assets
or invalid retained provenance. No agent browser inspection, screenshots,
browser automation, new visual suite or extensive native Excel checks.
No application code changes are made by this specification step.

## Out of Scope

- Changing Max's appearance or choreography.
- New characters, names, identities, taglines or signature concept lists.
- Gameplay advantages, scoring changes, challenge changes or reward triggers.
- Detailed realistic anatomy, actor likenesses, continuous raster sprite production or automatic rigging of existing flat artwork.
- A temporary preview website, additional game mode or character editor.
- Audio analysis, beat matching, new music, FX toggles or scene controls.
- Half-screen/mobile optimisation, backend services or persistent character choice.
- Markdown in application code; active tracker Markdown remains the existing exception.

## Further Notes

ADR0008 records the accepted articulated-character direction and replaces
the pose-atlas rendering part of ADR0004 when implemented. The deployed
version34 still uses the current art; this spec does not claim replacement
art or movement has been approved. Discovery decisions are confirmed by
the user's /to-spec request; appearance and movement approvals are upcoming
deliverables. Keep temporary previews separate from production bundles.

Integration clarification 2026-12-12: user approved focused event/clock tests
for two-second signature continuity during ordinary input, miss interruption
and pause/resume. User requested spy display rename0.08 to0.07; this is the
sole name exception, retaining approved design/moves and stable internal ID.
