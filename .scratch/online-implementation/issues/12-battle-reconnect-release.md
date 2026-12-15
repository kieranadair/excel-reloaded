# Reconnect, forfeit and public friend-battle release

Type: implementation
Status: ready-for-agent
Completion: in progress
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
