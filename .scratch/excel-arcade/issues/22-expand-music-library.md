# 22: Expand the music library with user-selected tracks

**What to build:** Add the user's additional Pixabay music selections to the replaceable game audio library after the current round of tickets is complete.

**Blocked by:** 19: Finish focused compatibility checks and gameplay tuning (which follows20).

**Status:** ready-for-human

**Completion:** Completed and accepted on 2026-12-11 (public version25).

## Scope and scheduling

User explicitly deferred this work until the current round is finished. Do not download, bundle, add player controls or change current playback during ticket20/19. Preserve the current Acid Breaks track and independent Music/Sounds preferences. At implementation, check availability, creator/license provenance and portable asset sizes, then integrate a lightweight track-selection/playback policy consistent with solo static hosting. No backend or score storage. If downloading is blocked, tell the user which files are needed; do not substitute unrelated tracks.

The message contained17links and13unique tracks. Classic3/4/5/7 appeared twice; keep one library entry per unique source. Titles below are link-derived, not independently verified metadata.

## Requested sources

- Old School90s Rave Punk Classic4: https://pixabay.com/music/rock-old-school-90s-rave-punk-classic-4-472172/
- Old School90s Rave Punk Classic3: https://pixabay.com/music/rock-old-school-90s-rave-punk-classic-3-472170/
- Old School90s Rave Punk Classic5: https://pixabay.com/music/rock-old-school-90s-rave-punk-classic-5-472174/
- Old School90s Rave Punk Classic7: https://pixabay.com/music/techno-trance-old-school-90s-rave-punk-classic-7-472177/
- Industrial Breakbeat10: https://pixabay.com/music/hard-rock-industrial-breakbeat-10-472341/
- Industrial Breakbeat9: https://pixabay.com/music/hard-rock-industrial-breakbeat-9-472340/
- Industrial Breakbeat2: https://pixabay.com/music/hard-rock-industrial-breakbeat-2-472323/
- Industrial Breakbeat1: https://pixabay.com/music/hard-rock-industrial-breakbeat-1-472322/
- Old School90s Rave Punk Classic10: https://pixabay.com/music/drum-n-bass-old-school-90s-rave-punk-classic-10-472181/
- Old School90s Rave Punk Classic8: https://pixabay.com/music/drum-n-bass-old-school-90s-rave-punk-classic-8-472178/
- Old School90s Rave Punk Classic9: https://pixabay.com/music/rock-old-school-90s-rave-punk-classic-9-472179/
- Old School90s Rave Punk Classic6: https://pixabay.com/music/rock-old-school-90s-rave-punk-classic-6-472176/
- Old School90s Rave Punk Classic2: https://pixabay.com/music/rock-old-school-90s-rave-punk-classic-2-472168/

## Acceptance criteria

- [x] Start only after19; verify sources/licensing and preserve provenance.
- [x] Deduplicate and integrate available tracks through the replaceable audio configuration.
- [x] Define a simple selection/rotation experience, preserve gesture unlock/pause/replay and independent sound preferences, and keep static hosting portable.
- [x] Agent does cheap asset/lifecycle checks; user accepts the published music update.

2026-12-10: Ticket19 completed. This follow-up is unblocked and next when requested. Do not infer permission to start from this completion note.13unique source links preserved; current AcidBreaks remains unchanged.

2026-12-11 implemented772112d plus reviewcleanupb508228. All13unique userselectedtracks downloaded/licensed; originalAcidBreaks retained (14total). Newtracks encoded192kbpsMP3 withoriginalhashes/creator/licensemetadata preserved. User-steered policy: randomdifferenttrackonStart/Replay, immediatepause/samepositionresume,1sresultsfade. OneAudio/preloadnone.112tests then7targetedaudio tests aftercleanup, typecheck/root+prefixbuild/assetaudits andbothreviews pass. No browser; playback/loudness usercheckpending. Evidence implementation-22.json.

2026-12-11 publication: existingpublicSite version25 succeeded,14tracks available. Initialhostingpush exceeded64MiBrequestlimit; resolved by two smaller sourcecommits withoutchangingaudioquality. Source/license assets and code alreadypushed toGitHub. Async userbrowsercheck requested for Go/pause/resume/fade/randomReplay/volumebalance; acceptancepending.

2026-12-11 acceptance: user said “Looks great” after publication. Ticket22 complete; overall release acceptance recorded without claiming additional detailed browser results. All planned implementation tickets are complete.
