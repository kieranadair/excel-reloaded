# 05: Complete the eight-character roster

**What to build:** Add approved Zero Cell, Nia Array, Sheet Racer and 0.08 to the same complete select/play/results/replay journey, with each character's approved basic and signature reactions. All eight available immediately, names/lines correct, original default on reload, no persistent choice or gameplay differences. Reuse the established character interface; no additional engine or scoring design. User verifies appearances and motion variety.

**Blocked by:** 04: Play as the first approved character group.

**Status:** ready-for-human

**Completion:** implemented; user appearance/motion/layout checks pending

**User acceptance:** pending; required appearance/move gates are never implied by ticket approval.

## Acceptance criteria

- [ ] Zero Cell, Nia Array, Sheet Racer and 0.08 join the same selection/play/results/replay flow with their approved looks, lines and move sets.
- [ ] All eight characters are available immediately and have identical gameplay; no unlocks, powers or saved character preference.
- [ ] Each added character has varied basics and 5–7 approved random signature moves with the same trigger/no-repeat/always-on full FX contract.
- [ ] Preserve the existing character interface and gameplay random stream; no new scoring or engine design.
- [ ] Record user appearance/movement checks separately from cheap automated evidence; final cast contains no unapproved placeholders.

## Working constraints

Follow the agreed specification and existing working rules. Self-explanatory code, no application Markdown; supporting evidence TXT/JSON. Cheap automated behavioural checks only. All browser/visual/audio checks belong to the user. Preserve full-screen gameplay, prototype and asset provenance. Record automated evidence, actual feedback and pending checks separately.

## Implementation — 2026-12-11

Added Zero Cell, Nia Array, Sheet Racer and 0.08 using the approved diverse reference. Each has idle/completion and six approved signature poses in bundled original transparent pixel atlases with provenance/hashes. Reuses character selection, reactions and isolated cosmetic RNG; no scoring, engine, timing, persistence or music changes.

Selection now four columns/two rows. User screenshot exposed content-sized centring: grid items now stretch, every card uses equal 210px rows, full track width and identical 2px border dimensions. Name length/selection no longer changes card bounds. Title/kicker rise through increased title-to-mode spacing. Full FX always enabled and automatic scenes remain unchanged; no manual toggles or removed subtitle restored.

User checks pending: all eight characters appear/select/play/results/replay; new skins and signatures match approved themes without rectangular matte/clipping/adjacent pose leakage; all cards equal in size even selected; title placement/space feels right. Reload defaults to Max Cells. Agent performs no browser/visual/audio checks.

Automated evidence: npm run check passed: 129 tests across eleven files; TypeScript, production builds and offline asset/URL audits pass at root and subdirectory (seven character atlases included). No browser checks performed.

Static standards/spec reviews clear against23088c6. Published public version30 successfully; runtime b942e5f337232d530b91618fdfd7788efcd7d0ad, hosting c5f199c474d44817dbb853a8c89b65bc16120371. Native deployment succeeded; user appearance/motion/layout checks remain pending. Full release IDs in docs/evidence/release.json.
