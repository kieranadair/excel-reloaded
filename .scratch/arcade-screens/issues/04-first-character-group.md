# 04: Play as the first approved character group

**What to build:** Integrate approved Rhea Decksheet, RoboCopy and Luke Cellwalker alongside Max Cells, including the original's approved varied moves. Select them in the real grid and carry the selected character through gameplay, results and replay in memory only. Correct keys/completions use varied basics; multiplier increases choose each character's approved random signature moves without consecutive repeats. Cosmetic randomness stays separate from curriculum randomness. Retain ordinary rewards and always-on full effects. Demo this group before expanding; no placeholder unapproved skins.

**Blocked by:** 02: Approve shared and signature moves; 03: Play from the arcade title through the countdown.

**Status:** ready-for-human

**Completion:** complete for progression; requested card/title follow-ups bundled into ticket05

**User acceptance:** user supplied screenshot/layout feedback and explicitly authorised the next ticket with these fixes. No detailed move-by-move pass results claimed.

## Acceptance criteria

- [ ] Only after appearance and move approvals, Max Cells and the first three approved new characters are playable from selection through gameplay/results/replay.
- [ ] Selection shows correct names/lines, defaults to Max Cells on reload and retains selection in memory across replay without storing it.
- [ ] Shared varied basics and each character’s approved 5–7 signature moves react to the agreed events; multiplier recovery retriggers, immediate repeats are suppressed.
- [ ] Cosmetic random choices cannot alter curriculum sampling, points, timing, input requirements or success holds.
- [ ] Always-on effects and existing screen/run/streak rewards remain coherent and readable; no placeholder unapproved skins.
- [ ] Use cheap behavioural tests for selection/trigger/random boundaries; obtain user feedback on actual appearance and motion.

## Working constraints

Follow the agreed specification and existing working rules. Self-explanatory code, no application Markdown; supporting evidence TXT/JSON. Cheap automated behavioural checks only. All browser/visual/audio checks belong to the user. Preserve full-screen gameplay, prototype and asset provenance. Record automated evidence, actual feedback and pending checks separately.

## Paused — 2026-12-11

User requested a diverse recast before integration. Preliminary pose copies and the unimplemented selection test were removed from application source; generated originals remain outside the repository. Revised appearances are in ticket 01 and references/recast-roster.png. Do not integrate superseded human designs.

## Implementation — 2026-12-11

Recast approved: “Looks good /implement”. Max Cells, Rhea Decksheet, RoboCopy and revised Luke Cellwalker now select through a two-by-two keyboard grid and carry through play/results/replay in memory. New sessions default to Max Cells. Revised human pose atlases and retained RoboCopy design; provenance/hashes bundled beside source assets. No superseded human artwork integrated.

Varied shared basics; six signature poses/movements per character with local motifs. Signatures only on multiplier increases, including recovery; per-character last signature retained across replay to suppress immediate repeats. A separate seeded cosmetic generator never consumes gameplay Math.random. Full FX is always enabled; existing run/streak callouts and points retained.

Focused event/controller tests verify selection/replay, triggers, no-repeat, random-source isolation and identical gameplay/scoring/deadlines/success holds across cosmetic choices. Browser/appearance/audio checks belong to user.

User checks pending:
- Arrows choose each of the four characters; Enter plays that character; results/replay retain them, reload defaults to Max Cells.
- Appearances match the approved recast; sprite poses have no visible rectangular background, clipping or neighbouring pose leakage.
- Correct keys/completions vary small reactions; reaching 2x/3x/4x gives distinct signatures. Lose/rebuild a streak to see another signature; ordinary success remains smaller.
- Existing point/run/streak effects stay readable, pause freezes motion, FX toggle is absent, and inputs/timers remain responsive.

Automated verification: npm run check passed, 124 tests in ten files; TypeScript and both deployment builds passed. Offline audits also cover bundled pose image URLs at root and subdirectory. No agent browser/visual/audio checks performed.

Review follow-up: Reduced FX now substitutes a single static glyph for trail/copy/shockwave motifs, gives Max explicit static signature poses, and uses clean neutral atlas frames when the pose contains baked travel/duplicate effects. Other static signature poses remain. Shared reaction props now have one authority; atlas dimensions/frames are named; session selection IDs/layout are separate from visual configuration. Superseded figure-animation rules removed. User checks actual Reduced FX appearance.

User update: “The point of the game is the FX ... its on and there shouldn't be a way to turn it off.” Removed FX UI, preference, OS-motion reduction and all reduced presentation branches. Prior review requirement about Reduced FX is superseded. Music/Sounds controls, pause/focus protection, frame limits and fallback retained. Check full character movement and that FX toggle is absent; no Reduced FX check needed.

Final always-on verification: 125 tests in eleven files; TypeScript, both builds and offline root/prefix pose asset audits pass. Legacy saved FX-off settings are ignored and dropped when audio preferences save. No agent browser checks.

User also removed manual scene switching. Scene button removed; existing active-time automatic 20-second rotation and per-success surface reactions unchanged. Only Music/Sounds and Pause remain in header controls.

User removed the title-screen subtitle “90 seconds. All keys. Maximum damage.” Deleted without replacement.

Published public version29 successfully. Runtime source acbc102; hosting source d6e9668af79d715d5f814c77ed788974b46afc29. Native deployment succeeded; actual user appearance/motion/playtest pending. Saved intermediate versions27/28 were not deployed. Exact release IDs in docs/evidence/release.json.

Progression authorised: “/implement these and the next ticket in one go.” Follow-ups: equal character card dimensions; increase title-to-mode spacing and move title/kicker upward. Included in ticket05.
