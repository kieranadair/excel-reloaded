# Restore ordinary battle projectiles and prototype presentation parity

Status: ready-for-human
Type: bug
Completion: implemented; 222tests/26files +tools/assets/TS/root+prefix builds passed; spec/standards reviews no findings; published980334e/Check49413974187 check/deploy/publish success; owner visual acceptance pending

Owner reports normal successful patterns only reduce opponent health, without
the approved projectile. KO works and must stay intact. Inspect the approved
prototype91dc2f0; specials must extend matching single-player signature moves.

Cause: production integrated BattleSpecial but omitted prototype main.tsx's
separate ordinary projectile/impact path. Default attack timing had zero
travel, so ordinary damage appeared immediately. Floor/shimmer also omitted.

Fix: every ordinary completion sends a450ms directed shot, followed by impact
and damage. Restore arena grid floor/projectile shimmer. Special move and
payload retain one shared signature index with original per-move launch and
800ms travel. No defender recoil, input interruption or combat/scoring changes.
KO finish remains; its wait includes ordinary flight before charge begins.

Verification: cheap presentation clock and static React render tests cover
both ordinary directions, contact-only damage and all48 signature payloads
paired with original solo move names. No browser automation. Owner checks
ordinary shot and five-clean special in live game. Draw ticket13 stays queued.
