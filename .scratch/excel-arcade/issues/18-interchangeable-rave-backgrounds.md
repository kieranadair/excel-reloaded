# 18: Deliver interchangeable rave backgrounds

**What to build:** A player sees distinctive trippy background scenes that respond to successes and combos while the sheet and input hints remain readable.

**Blocked by:** 11: Play a complete round with chords.

**Status:** ready-for-agent

Spec: [Excel arcade — solo first release](../spec.md).

- [ ] Implement a replaceable background preset/event interface separate from game rules. Source suitable licensed effects or independently implement procedural patterns in the agreed style.
- [ ] Include a liquid-distortion treatment and a geometric/demoscene treatment guided by the directly viewed stills: bright curved trails, red-white line fans, tiled shaded shapes on acid yellow and neon raster bands. These are style references, not a requirement to copy footage.
- [ ] Choose a practical initial preset set within this slice, with capability to replace/add scenes. Completion/streak/run events can pulse intensity, colour or switch presets; input timing stays independent of visuals/music.
- [ ] Keep foreground sheet/keys/score crisp and undistorted, retain compact side spacing and avoid horizontal overflow in narrow windows.
- [ ] If adapting Liquid Shape Distortions, preserve MIT notices and review any separately bundled snippet/dependency licenses; do not import the art editor/export/analytics stack. Use HYPERPOP as aesthetic inspiration without implicitly adopting its AGPL theme code.
- [ ] Reduced FX calms or stops background motion; provide a low-cost fallback and cap render density/complexity so gameplay remains responsive.
- [ ] Check representative responsiveness and frame cost in the game, plus reduced-FX behaviour and static-build asset loading. No need to recreate unseen reference-video motion exactly.
