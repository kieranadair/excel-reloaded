# EXCELRELOADED resume

Updated 2026-12-13. Release35 accepted; live runtime unchanged.
Next: /to-spec for online-play. All wayfinder decisions are closed:
.scratch/online-play/map.md. Then implementation tickets, not code yet.

Scope: public solo, shared results, then CPU/friend battle in playable stages.
Detailed standalone owner configuration guides, not chat-led setup.
Delivery plan and optional 1h28 Harvard video: docs/ONLINE_DELIVERY.txt.
WORKING_RULES.txt includes visual preferences and setup artifact requirements.

Battle prototype APPROVED: prototype/battle-presentation 91dc2f0.
Never merge; source .tmp/battle-prototype/ on branch, ignored local copy.
Preview port3000 may need restarting; prototype RUN.txt has commands.
ADR0013: A arena, solo-proportioned workbench/checklist, avatars on own sides,
move-specific projectile extensions, contact popup, no defender recoil.

ADR0012: next app round removes solo multipliers/tiers for repeating five-clean
50,000 bonuses, large named accomplishments and longest streak. Separate ring
bonuses. Not implemented. ADR0011 removes pause globally; also pending.

ADR0014: solo-only shared boards/benchmarks; session battle counters, no saved
battle records. Best-of-three default, single/best-of-five; 0–0 between HP.
Friend link or explicit local CPU only, no lobby/fill/takeover. After departure
finish battle, series by forfeit; no unplayed wins. Ready-up links expire unused
at 30min; reconnect grace 10s, no pause. Replay same connection. Service failure
records no failed-battle result, offers solo/CPU.

Cloudflare Free/custom domain/checked main publishing: ADR0009. Hard A$20–25,
no paid overage. Anonymous solo results: ADR0010. Nothing provisioned; no final
specification yet. Start DEVELOPMENT.txt; product DESCRIPTION.txt; terms
GLOSSARY.md; docs/adr/. Accepted release/checks: docs/evidence/release.json.
All browser QA by user; agent checks cheap automated only.
