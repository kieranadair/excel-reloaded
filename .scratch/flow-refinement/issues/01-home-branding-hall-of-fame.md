# 01: Home, branding and Hall of Fame page

**What to build:** Players navigate three home options and open a full-page Hall of Fame using only keys, while the app loses its top bar and keeps its approved branding and always-on audio.

**Blocked by:** None (can start immediately).

Status: ready-for-agent
Type: feature
Completion: Not started
User acceptance: Breakdown approved; implementation not yet reviewed

## Acceptance criteria

- [ ] Home order is SINGLE PLAYER, BATTLE MODE with smaller 2 players subtitle, HALL OF FAME; Up/Down selects and fresh Enter opens. Preserve working existing battle entry until ticket05 replaces its setup.
- [ ] Hall of Fame is a full page rather than a dialog, reachable from home and the existing post-naming flow. Heading HALL OF FAME and subtitle Top 100 players globally replace public ranking headings consistently.
- [ ] Preserve top-ten prominence, compact remaining ninety, ordering and new-entry highlight. Esc alone returns to the origin, preserving home highlight; Enter does not close.
- [ ] Remove Current rules, Submitted rounds and repetitive lower explanations. Close is small corner text or restrained blue outline, never the thick white box. Loading/error/retry/return paths remain keyboard accessible.
- [ ] Remove top bar and all its controls. Home keeps its title/tagline; subsequent screens get smaller floating branding with reserved space so it never overlays game/results content.
- [ ] Music and sounds are always enabled, including for browsers with old saved mute preferences. Remove toggle UI/preference persistence while preserving menu silence, countdown start, focus policy, result fade and audio failure fallback.
- [ ] All screen changes block held/repeated/composing keys from activating the next screen. No added L shortcut, FX switch, pause or manual scene controls.

## Verification

Extend session/qualification navigation event tests for three options, origin-aware Esc and held-Enter isolation. Check always-on audio lifecycle with existing cheap seams, TypeScript and relevant build checks; no visual snapshot or browser tests.

## Scope and traceability

Implements parent spec user stories 1, 2, 3, 4, 5, 6, 7, 20, 22. Parent spec and ADR0019 govern exact copy and behavior. No prototype gate. Existing full-screen, cheap-check, owner-browser and Free-only constraints apply.
