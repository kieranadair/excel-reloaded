# Approved build and portability decisions

Approved by user before implementation-ticket publication on 2026-12-09.

- TypeScript + Vite for development and static production builds; React for interface composition; CSS/SVG for HUD, key hints and scripted sheet illustrations; Canvas/WebGL for effects where appropriate.
- Keep keyboard recognition, challenge progression, timing and scoring independent of React and decorative rendering. Define reusable challenge steps, fixtures and visual milestones as content. Sheet visuals illustrate input; no Excel execution engine.
- Visual effects, music and sounds remain independently replaceable. Use researched suitable royalty-free assets and procedural code in the established arcade/rave style. Keep source/license records. Initial music is the downloaded user-selected Pixabay track.
- Deliver a conventional portable project: committed dependency lockfile, documented install/dev/test/build commands and static output. No runtime reliance on this Cloud environment, preview origin, attachment locations or absolute local paths. Support root and configured subdirectory hosting.
- Future source/version storage is GitHub. Public play uses a static website host; provider remains selectable. No first-release server/database/accounts/score history. Sound/effects preferences may persist locally.
- Preserve playable prototype, screenshots, specification, research/decisions and asset provenance in the repository handoff. The prototype is primary-source design evidence, not production architecture.
- Repository creation/push and public deployment are separate actions once a destination is available. Neither has been performed by publishing these local tickets.

[Build-ready spec](spec.md) · [Prototype](prototype/play.html) · [Latest visual capture](prototype/screenshots/08-arcade-reference-pass.png) · [Implementation tickets](implementation-index.md)

Repository destination supplied by user during ticket 11 implementation: https://github.com/kieranadair/excel-reloaded . Canonical local checkout: /workspace/excel-reloaded. Original workspace references are preserved and copied into that checkout. Public game hosting remains undecided.
