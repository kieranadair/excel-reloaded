# Reconnect, forfeit and public friend-battle release

Type: implementation
Status: ready-for-human
Completion: implemented; owner activation/acceptance pending
Reference: ../../online-play/spec.md; ADR0014/0018

Scope
- Ten-second same-seat reconnect while authority keeps running; clear held keys.
- Explicit Quit commits departure immediately. After grace freeze that seat,
  finish the current battle, then declare series forfeit. Between battles no
  invented battle; both gone clean up without winner. No bot takeover.
- Authority outage/quota is no-result, never inferred opponent departure.
- Bound reconnects, messages, room activity and expiry; Free-only release guide
  with exact owner actions and a reversible friend capability gate.
- Preserve completed results/counters, solo and local CPU availability.

Acceptance
- Event/clock tests cover reconnect boundary, frozen departure, forfeit and
  both-gone cleanup; request/message checks cover authority/security limits.
- Fresh authenticated snapshot repairs pending progress without replaying keys.
- Owner config and browser acceptance are recorded separately; no agent browser
  work or provider provisioning. Public activation requires owner Free checks.

## Results
Initial full check246tests/29files plus tools/assets/TS/root and prefix audits.
Review fixes73cb0ff/3e0af4d: stale sockets, presence broadcast, authority failure,
silent-seat detection, independent heartbeat and bounded missing acknowledgements.
19focusedtests+TypeScript pass; both independent reviews now clear.
No agent browser checks or provisioning. Production still unbound/disabled.
Follow docs/setup/09-PUBLIC-FRIEND-BATTLES.txt for Free check, recovery pin,
exact binding/migration/flag configuration, public check and reversible gate.

Published f2b3978/run49464642351: full248tests/29files, check/deploy success.
Retained archive verified; live capability enabled:false. No provisioning.

Owner confirmed Workers Free and set the feature variable, but dashboard
contained only RESULTS_DB. Production binding/SQLite migration and text flag
now added to wrangler.jsonc for checked deployment; no new D1 or secret.

Activation95738d2/Check49468890252: full checks passed; publish blocked at
archive preservation. Pinned49464642351 was pruned by documentation run18365d3
before owner pinned it. Retained replacement49464952686/artifact16843967577
verified. Agent variable-edit403: owner must setCF_ACCEPTED_RUN_ID accordingly.
No namespace provisioned/public capability stillfalse until successful publish.

RESOLVED: owner corrected pin49464952686. Public activation published243dbd2/
run49469621543, fullcheck248tests/29files and deploy successful. Live capability
enabled:true. Owner browser acceptance pending; no further setup needed.
