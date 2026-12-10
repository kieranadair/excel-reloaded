# Trippy visual references — implementation candidates

User supplied these additional references after spec publication. Reviewed page/source and repository license metadata on 2026-12-09; not yet integrated or performance-playtested in the game.

## Liquid Shape Distortions

- Demo: https://collidingscopes.github.io/liquid-shape-distortions/
- Source: https://github.com/collidingScopes/liquid-shape-distortions
- License: https://github.com/collidingScopes/liquid-shape-distortions/blob/main/LICENSE.txt — MIT, copyright 2025 Alan Ang. Retain copyright/permission notice with any substantial copied/adapted code. License text captured alongside this note.
- Browser-rendered WebGL shader art with liquid motion, distorted patterns, shadows and light. Source describes fractal Brownian motion and 3D simplex noise, random seeds and controls for speed/pattern/colour. Shader is inline in the demo; runtime scripts separate controls/export.
- Good candidate for a swappable game background: slow liquid colour motion during ordinary play; short distortion/amplitude/colour pulses on completed prompts, streak thresholds and flawless runs. These reactions follow gameplay events, never determine input timing. Keep HUD/sheet/input text undistorted and foreground panels readable.
- Adapt the rendering component only if useful; do not import the entire art editor, controls, analytics or video-export stack. Check attribution requirements of any separately bundled shader/noise snippets/dependencies when selecting code.
- Prefer capped pixel density/render scale and pause or reduce motion when requested; retain a simple fallback if WebGL unavailable. Exact preset and intensity are implementation choices to playtest.

## HYPERPOP vaporwave CSS article

- Article: https://hyperpop-demo.netlify.app/posts/css-tricks-vaporwave/
- Source theme: https://github.com/brennanbrown/hyperpop
- Repository license: https://github.com/brennanbrown/hyperpop/blob/main/LICENSE — GNU AGPL version 3 or later, copyright 2025 Brennan Brown (full text reviewed; GitHub classifier reports Other). Article says examples may be adapted; do not interpret this as an MIT/public-domain license for the theme.
- Techniques described: neon text shadows, magenta/cyan chromatic separation, slowly shifting gradients, scanlines, holographic borders, glitch headings and layered translucent panels. Article includes reduced-motion/performance guidance.
- Use as visual inspiration for self-authored small effects: chromatic separation on big score flares/callouts, holographic border accents and low-contrast background gradients. Keep command labels and keycaps crisp. No theme code adopted; do not import the whole theme or its media. If later copying theme code, review the actual license requirements at that point.

## Fit with agreed direction

These add organic liquid motion and vaporwave surface accents to the existing Jet Set Radio/Tetris Effect/DDR/Wipeout direction. They complement the compact sheet-left/avatar-right composition, score energy and sourced/procedural replaceable assets. Not a new game mode or a request to distort the spreadsheet content. Keep all visual presets independently replaceable, react to recognised input events, and honour reduced FX without changing timing/scoring. No prototype code changed for this reference addition.

## Additional feel references — user supplied, access blocked

- Reddit: https://www.reddit.com/r/oldskoolrave/comments/1oziuaa/question_i_love_oldskool_rave_music_videos_like/
- YouTube: https://www.youtube.com/watch?v=0MjNsNW8DvM
- Added by user as more inspiration for feel. Retrieval attempted 2026-12-09: Reddit returned HTTP 403; YouTube watch/oEmbed requests returned tunnel HTTP 403. Neither thread content nor video frames/audio were inspected. Do not attribute specific visual techniques, song/artist names or commenters' recommendations to these sources without viewing them later.
- Preserve both for visual/feel review during implementation. They reinforce the user-stated old-school rave direction; existing confirmed high-energy arcade/electro-breaks brief remains authoritative. No replacement of selected Pixabay track or import of reference footage/audio is implied.

## Jesus On E's — user-identified rave/demoscene feel reference

- Reference: https://www.exotica.org.uk/wiki/Jesus_On_E%27s
- User describes it as a music video with raver visuals made for ProTracker, supplied to clarify the related inaccessible YouTube reference. Preserve this as the user's description, not independently verified technical metadata.
- Retrieval on 2026-12-09 returned a “Verifying your browser” interstitial, including the wiki plain-text view. Article content, screenshots and demo playback were not inspected. No specific scene descriptions, credits, production facts or reuse permissions verified.
- Design interpretation from user's stated intent: bring old-school rave/demoscene energy into the game alongside existing arcade references. Candidate independently authored treatments include palette cycling, plasma-like colour fields, looping geometric tunnels, kaleidoscopic patterns and bold moving text; these are proposed ways to express that direction, not claims about scenes in this demo.
- Use quick scene/preset transitions and stronger bursts for clean streaks/themed runs while keeping the sheet and key hints legible. Visual rhythm may create atmosphere but must not gate input timing. Reduced FX remains available. Keep selected Pixabay soundtrack and replaceable visual/audio architecture.
- This is inspiration, not a licensed asset source. No footage, music, graphics or source code from the demo was downloaded/adopted.

## Uploaded archive inspection

User supplied Jesus_On_Es.lha. Preserved/extracted under [jesus-on-es](jesus-on-es/README.md). Contains 16 MOD music modules only (M.K. signatures; first track identified by ffprobe/libopenmpt). No visual demo executable, disk image, video or screenshots. Archive does not yet provide viewable reference visuals. Metadata inspected, not played/listened to. No license included; selected Pixabay track remains unchanged.

## Direct visual evidence — four user-supplied stills

User provided four photographs of the demo playing on a monitor. These images were visually inspected in chat. They establish specific appearance references even though the linked video/article remain inaccessible. Motion, timing and scene transitions have not been observed; proposed animation below is an adaptation, not a playback description.

1. **Trails/overlapping forms:** near-black background; saturated electric-blue curved bands with repeated overlapping contours and brighter white/red patterned forms. Adaptation: short geometric/sprite trails with limited bright colours and persistence, rather than only smooth modern particle bloom.
2. **Wireframe fan:** thin red/white pixel-stepped lines form an overlapping angular fan on black. Adaptation: rotating line fans or wireframe geometry with trails and changing orientation. The visible player timeline/waveform is video-player UI, not established demo artwork.
3. **Tiled polygon field:** acid-yellow background carrying repeated small shaded grey/blue faceted shapes on a regular offset grid. Adaptation: a looping field of simple low-poly shapes with shifting phase/scale/orientation, with opaque foreground play panels retaining contrast.
4. **Raster-band columns:** red/green and magenta stacks of thick horizontal shapes against black, alongside a yellow rectangular region. Adaptation: twisting/wobbling raster-bar columns, palette changes and stretched bands as an alternate scene preset.

Shared direction: bold limited palettes, visible pixel edges, simple repeated geometry, high contrast and distinct visual scenes. Combine with arcade HUD/avatar/callouts, rather than replacing the whole interface with the reference. Use independent procedural approximations or suitably licensed effects, not the photographed footage as a shipped asset. Background movement remains ambient; combo achievements can intensify or switch presets. Preserve existing compact layout, readable keys/sheet and reduced FX. Do not add required beat timing or change the chosen soundtrack.
