# 01: Home, branding and Hall of Fame page

**What to build:** Players navigate three home options and open a full-page Hall of Fame using only keys, while the app loses its top bar and keeps its approved branding and always-on audio.

**Blocked by:** None (can start immediately).

Status: ready-for-human
Type: feature
Completion: Implemented and independently reviewed
User acceptance: Breakdown approved; owner browser feedback pending

## Acceptance criteria

- [x] Home order is SINGLE PLAYER, BATTLE MODE with smaller 2 players subtitle, HALL OF FAME; Up/Down selects and fresh Enter opens. Preserve working existing battle entry until ticket05 replaces its setup.
- [x] Hall of Fame is a full page rather than a dialog, reachable from home and the existing post-naming flow. Heading HALL OF FAME and subtitle Top 100 players globally replace public ranking headings consistently.
- [x] Preserve top-ten prominence, compact remaining ninety, ordering and new-entry highlight. Esc alone returns to the origin, preserving home highlight; Enter does not close.
- [x] Remove Current rules, Submitted rounds and repetitive lower explanations. Close is small corner text or restrained blue outline, never the thick white box. Loading/error/retry/return paths remain keyboard accessible.
- [x] Remove top bar and all its controls. Home keeps its title/tagline; subsequent screens get smaller floating branding with reserved space so it never overlays game/results content.
- [x] Music and sounds are always enabled, including for browsers with old saved mute preferences. Remove toggle UI/preference persistence while preserving menu silence, countdown start, focus policy, result fade and audio failure fallback.
- [x] All screen changes block held/repeated/composing keys from activating the next screen. No added L shortcut, FX switch, pause or manual scene controls.

## Verification

Extend session/qualification navigation event tests for three options, origin-aware Esc and held-Enter isolation. Check always-on audio lifecycle with existing cheap seams, TypeScript and relevant build checks; no visual snapshot or browser tests.

## Scope and traceability

Implements parent spec user stories 1, 2, 3, 4, 5, 6, 7, 20, 22. Parent spec and ADR0019 govern exact copy and behavior. No prototype gate. Existing full-screen, cheap-check, owner-browser and Free-only constraints apply.

## Implementation evidence

Session navigation now owns the Hall of Fame origin, including publication
handoff without replay. Header/preferences are removed; audio lifecycle is
unchanged apart from always-enabled layers. Full-page board supports Esc
return and R retry. Existing battle setup remains until ticket05.

Focused session/qualification/audio checks:28 passed. Integrated checks:255
game tests, asset/tool checks and root/prefix build audits passed. No browser
checks performed. Spec review:0 findings. Standards review:2 documentation findings corrected
(glossary audio definition and checkpoint scope); reviewer confirmed both
resolved. No runtime findings. Published by checked workflow49561504203;
check, deploy and publish step succeeded. Durable evidence:
docs/evidence/flow-refinement.json. Owner acceptance remains pending.

Owner check: home arrows/Enter, Hall of Fame Esc return, floating branding,
and countdown/music/sounds after an old muted setting.
