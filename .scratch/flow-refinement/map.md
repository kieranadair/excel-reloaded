# Flow refinement implementation queue

Status: ready-for-human
Completion:01–13 implemented, reviewed and published;10–13 visual feedback pending
User acceptance: Original nine-ticket breakdown approved; tickets10–13 are owner-requested follow-ups. No prototype phase.

Parent: [Production spec](spec.md). Work only tickets whose blockers have recorded completion.

| Ticket | Blocked by |
| --- | --- |
| [01 — Home, branding and Hall of Fame page](issues/01-home-branding-hall-of-fame.md) | None |
| [02 — Character entrances and Officer K](issues/02-character-entrances-officer-k.md) | None |
| [03 — Keyboard naming and public score publication](issues/03-keyboard-naming-publication.md) | 01 |
| [04 — Streamlined solo results](issues/04-solo-results.md) | 01 |
| [05 — Friend-only battles and running tally](issues/05-friend-round-tally.md) | 01 |
| [06 — Invitation waiting screen](issues/06-invitation-waiting.md) | 05 |
| [07 — Shared character selection](issues/07-shared-selection.md) | 02, 06 |
| [08 — Battle dialogue and expressive results](issues/08-battle-dialogue-results.md) | 05 |
| [09 — Browser-conflicting shortcuts](issues/09-browser-shortcuts.md) | None |
| [10 — Solo speech bubbles and persistent five-move guidance](issues/10-solo-dialogue-and-ring-guidance.md) | None |
| [11 — Remove results dance text](issues/11-results-dance-without-move-text.md) | None |
| [12 — Progressive solo streak rewards](issues/12-progressive-solo-streak-rewards.md) | None |
| [13 — Results spacing](issues/13-results-spacing.md) | None |

Tickets01–06 implemented, independently reviewed and published.
Owner approved02 correction,03 keyboard form and05 friend-only tally. Ticket12 implements additional solo groups5/10/15/20… with+50k bonuses (ADR0020).
Ticket07 implemented/reviewed/published; owner approved including visual correction.
Ticket08 implemented/reviewed/published and owner approved.
Ticket09 implemented/reviewed/published and owner approved.
Ticket10 implemented/reviewed/published; owner visual check pending.
Ticket11 implemented/reviewed/published; owner appearance check pending.
Ticket12 implemented/reviewed/published; owner appearance check pending.
Ticket13 implemented/reviewed/published; owner fullscreen spacing feedback pending.
No implementation tickets remain. Next: owner fullscreen feedback, then capture/purge.

Each ticket includes its own focused verification. After all tickets land, run the established integrated release checks and obtain concise owner feedback. Browser checks remain owner-owned. Do not claim new acceptance or publication from ticket completion alone.

These are vertical production slices: existing battle setup can remain functional after01;05 replaces its CPU/series path before06/07 refine waiting/selection. Ticket08 can strengthen results independently of07. Preserve shared combat/rendering rather than deleting reusable machinery with CPU-only code.
