# Spectacular battle specials and knockout finish

Status: ready-for-human
Type: feature
Scope: integrate approved 48 signature projectile extensions and 15 battle callouts; rename Home Multiplayer to Battle Mode. Every five clean completions chooses a non-repeating move/message per fighter. Damage and message appear at projectile contact. Opposing attacks coexist; normal incoming hits never move or interrupt a fighter. Cosmetic choices never alter combat.
Owner addition: after final health decision, winner charges across arena, collides, loser spins comically offscreen. This terminal-only exception supersedes ADR0013's stationary-fighter rule. No edge-on 3D rotations. Results/replay wait for finish. Hidden time advances combat but never backlogs effects.
Blockers: 08 implemented and deployed; owner explicitly authorized09.
Verification: cheap event/clock/reaction tests, TypeScript and existing full check. Owner visual play-through.

Completion: implemented eca4510. Full check218tests/25files, assets/tools, TypeScript and root/prefix builds passed. Review fixes b31f1d6: preserve visible delayed attacks; independent non-repeating special metadata; distinct rockets/exhaustive payloads.16focused checks and TS passed. Spec rereview passed; standards rocket rereview passed. No browser checks or owner acceptance claimed.

Publication: source87db6c9, Check49411745079 check/deploy/Publish checked static game succeeded. Owner visual acceptance pending. No configuration changes.
