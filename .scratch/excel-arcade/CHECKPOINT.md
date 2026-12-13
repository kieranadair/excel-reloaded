# EXCELRELOADED resume

Updated 2026-12-13. Source now implements online tickets01/02 at6e7687f:
repeating five-clean50,000 rewards, individual named accomplishments, longest
streak, no multiplier/tiers; no pause/resume, continuous elapsed gameplay and
safe held-key clearing. User checks/publication pending. Live release35 stays
unchanged: docs/evidence/release.json. New check evidence:
docs/evidence/solo-five-clean.json (189 unit tests/fullchecks passed).

Active implementation: .scratch/online-implementation/; tickets01/02 ready for
human check. PLAN.txt records proposed03–12, not yet approved/published.
No Cloudflare account/domain/service configuration performed. Next: user checks
01/02, then approved next ticket. Offer preview; do not open browsers.

Spec: .scratch/online-play/spec.md. All wayfinder decisions closed, map.md.
Delivery/config guides/video: docs/ONLINE_DELIVERY.txt. WORKING_RULES.txt.
Architecture: ADR0009–0014; source/product: DEVELOPMENT.txt, DESCRIPTION.txt,
GLOSSARY.md. User does all browser QA; agent cheap automated checks only.

Approved battle prototype: prototype/battle-presentation91dc2f0. Never merge;
.tmp/battle-prototype/ source on branch and ignored local copy. ADR0013 preserves
A arena/shared checklist, local-left/rival-right, tailored travelling effects,
contact popup/no recoil. Production battle not implemented.

ADR0014: solo-only shared rankings/benchmarks; temporary battle counters, no
saved records. Best-of-three default, single/best-of-five. Friend link or CPU,
no lobby/fill/takeover.30min unused links,10s reconnect, same-connection replay.
After friend leaves finish battle, series by forfeit; no unplayed wins.
Service failure yields no failed-battle result. Cloudflare Free only, hard
A$20–25 ceiling. Preserve prototype/art/asset provenance and recorded decisions.
