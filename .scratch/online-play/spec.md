# Public launch, anonymous solo results and battle mode

Status: ready-for-agent
Specification version: 1
Date: 2026-12-13
Owner review: pending
Implementation: not started

## Problem Statement

EXCELRELOADED is an accepted portable solo arcade game, but its current preview
is not an owner-operated public release. The owner wants a straightforward
route to a custom domain, playful global score comparisons, and spectacular
battles against a computer or a friend, without player accounts or surprising
bills. Configuration should be possible from complete written instructions,
without a long sequence of chat-dependent setup steps.

Current solo scoring escalates multipliers and streak categories, and focus
loss pauses play. The desired next version instead rewards every group of
five clean completions equally and keeps gameplay time running when away.
The approved battle prototype establishes appearance, not network authority.

## Solution

Deliver one staged project, keeping each completed stage playable:

1. Public solo: portable static client on Cloudflare Free, custom domain,
   checked automatic publishing, restoration guide, repeatable five-clean
   bonuses and removal of pause globally.
2. Shared solo results: anonymous top 100, recent empirical benchmarks and
   browser-local solo history, with validation, moderation and bounded usage.
3. Battle: local computer first, followed by friend invitation links and
   single/best-of-three/best-of-five series using the approved presentation.

Use Free products only. Preserve standalone solo and local computer play when
results or friend-battle services are unavailable. No accounts, public lobby,
automatic opponent fill or computer takeover. Setup guides are deployment
artifacts; the optional conceptual learning video is separate.

## User Stories

1. As a player, I want a public URL so I can play without a portal account.
2. As a player, I want bundled game assets so gameplay does not depend on external media services.
3. As a player, I want solo to start even when ranking services fail so I can still enjoy the game.
4. As a player, I want familiar fullscreen sheet/input proportions so the new features preserve the accepted feel.
5. As a player, I want every five clean challenges to earn a bonus so reward targets remain understandable.
6. As a player, I want the same 50,000-point reward each time so subsequent streak groups do not get harder to earn.
7. As a player, I want wrong keys and timeouts to reset the five-clean counter so clean execution matters.
8. As a player, I want recovered mistakes to remain playable without counting as clean completions.
9. As a player, I want independent themed-run bonuses so those challenges retain their purpose.
10. As a player, I want large named accomplishments with bonus amounts so earned rewards feel spectacular.
11. As a player, I want longest streak displayed so I can appreciate sustained accuracy without score multipliers.
12. As a player, I want time to continue when switching windows so leaving does not freeze a round.
13. As a player, I want released or unfocused keys cleared so returning cannot leave a chord stuck.
14. As a player, I want my personal best and last 20 solo results kept locally so I can notice improvement without registering.
15. As a player, I want storage failure to leave the game playable so privacy settings do not block play.
16. As a player, I want a prominent top 10 and a compact remaining 90 so I can see the global top 100 together.
17. As a qualifying player, I want required three initials and a country so I can mark a qualifying result without an identity profile.
18. As a player, I want offensive initials filtered so the public board remains welcoming.
19. As a player, I want repeated qualifying runs permitted so no account-based identity enforcement is needed.
20. As a player, I want an overall comparison and formula/shortcut/category splits so feedback reflects different Excel skills.
21. As a player, I want quintiles and my position shown against actual submitted rounds so the comparison is honest and fun.
22. As a player, I want Benchmark building for insufficient samples so missing data is not presented as a meaningful ranking.
23. As a player, I want unseen categories treated as no sample rather than zero performance.
24. As a player, I want scoring versions separated so old multiplier scores do not overwhelm new scores.
25. As a player, I want to choose computer battle or a friend link so opponent entry stays simple.
26. As a player, I want computer battle to work locally so multiplayer service quotas do not affect it.
27. As a player, I want the computer to vary its timing and sometimes make mistakes so it feels like a playful opponent.
28. As an inviter, I want to choose series length and copy a link so arranging a fight is easy.
29. As an invited friend, I want the link to lead directly to the battle setup so no public matchmaking is required.
30. As a player, I want both people to ready up before the countdown so neither starts unexpectedly.
31. As a player, I want best-of-three by default, with single and best-of-five alternatives, so battles feel like a series.
32. As a player, I want a 0–0 series score between the health bars so the series state is immediately visible.
33. As a player, I want my avatar left and my opponent right so perspective is consistent.
34. As a player, I want different costume colours for matching avatars so both players remain identifiable.
35. As a player, I want the same ordered challenges with independent progress so the fight is fair without waiting for the other player.
36. As a player, I want a bounded checklist of both players' progress so I can see our shared challenge order without scrolling.
37. As a player, I want longer challenges to hit harder so damage reflects the effort of the action.
38. As a player, I want every five clean completions to launch a special so battle rewards use a predictable cadence.
39. As a player, I want special effects to extend each character's original move so they retain their distinct personalities.
40. As a player, I want simultaneous projectiles without crossing avatars or recoil so attacks remain readable.
41. As a player, I want hit messages and damage numbers at projectile contact so spectacle has clear timing.
42. As a player, I want incoming hits not to interrupt my input so battle does not sabotage keyboard recognition.
43. As a player, I want knockout rather than a timer to end each battle so it feels like a fight.
44. As a player, I want a brief reconnection opportunity so a transient connection loss need not end the series.
45. As a player, I want a departed friend to leave the current battle playable so the ending is not abrupt.
46. As a player, I want a funny forfeit notice after that battle so the departure and series result are clear.
47. As a player, I want only completed battles counted so forfeits do not invent wins for unplayed battles.
48. As a player, I want temporary human/computer win counters so records stay lightweight and disappear between visits.
49. As a player, I want both people to continue between battles so neither is rushed into the next fight.
50. As a player, I want Fight again on the existing connection so rematches do not need repeated links.
51. As a player, I want an outage distinguished from a friend quitting so service failures do not create false wins.
52. As the owner, I want a hard non-billable service configuration so popularity cannot produce surprise usage bills.
53. As the owner, I want bounded requests, storage and room lifetimes so free resources cannot grow without control.
54. As the owner, I want deployment only after checks pass so broken changes do not automatically go live.
55. As the owner, I want a known restoration procedure so I can return to an accepted release.
56. As the owner, I want detailed standalone setup guides so configuration does not depend on a chat session.
57. As the owner, I want explanations beside configuration actions so I understand what each action changes.
58. As the owner, I want a secure way to remove board entries so moderation does not require a public admin interface.
59. As the owner, I want lightweight automated evidence and concise manual checks so verification stays economical.
60. As the owner, I want one optional authoritative conceptual video so learning does not distract from delivery.

## Implementation Decisions

### Delivery and account boundaries

- Preserve the static TypeScript/React/Vite client and bundled music/art. Keep
  the original prototype and accepted character assets/provenance intact.
- Use Cloudflare Workers Static Assets for the public client, Free D1 for
  shared solo summaries/boards, and Free SQLite-backed Durable Objects with
  hibernating WebSockets for friend-room authority. These are the initial
  implementation choices, subject to verifying actual Free eligibility and
  current quotas during setup. If any requires paid usage, leave that feature
  disabled and preserve the earlier playable stage; do not substitute a paid
  plan automatically. No R2 or external streaming dependency is needed.
- Route static assets before dynamic execution. A dynamic quota failure must
  not make the static client, music or local modes depend on a failing Worker.
- First deliver public solo, then shared results, then local computer battle,
  then friend battle. Stage boundaries are releases, not separate products.
- Existing main-branch CI remains the quality gate. Publish only the checked
  commit/artifact after successful checks/build. Disable any separate provider
  auto-publish path that could publish main before checks finish. Experiment
  and prototype branches do not publish production. Do not merge the prototype.
- Owner supplies the actual domain and owns the registrar/provider accounts.
  Domain purchase, plan changes and credentials are not authorized by this
  specification. Configuration guides identify where owner input is required.
- Minimal deployment credentials live in CI/provider secret stores, never
  client bundles or tracked configuration. Separate preview and production
  data/rooms/secrets. Produce release identity and a verified restoration path.
- No paid plan, automatic upgrade, paid add-on or metered fallback. Verify each
  activated product's plan rather than relying on the account's CDN tier.
  Hard ceiling is A$20–25/month; domain registration is an explicit owner cost.
- Provide owner controls to disable new shared submissions or friend rooms
  independently while leaving static/local play working. Shared availability
  is best effort under Free quotas, not a viral-capacity guarantee.

### Solo scoring and continuous time

- Remove solo score multiplication and ranked streak tiers. Ordinary prompt
  score remains rounded base points multiplied by one plus remaining-window
  fraction, with no streak multiplier. Preserve existing bases, deadlines,
  recognition, success hold and themed-run sampling.
- Count consecutive clean full prompts. Every fifth earns exactly 50,000,
  an appropriate random solo callout and a character signature. Next reward
  requires another five; no rising threshold. Keep longest uninterrupted
  streak separately from the repeating five-segment progress display.
- A wrong key or timeout resets the incomplete group. Completing a prompt
  containing a mistake does not rebuild it. Key release is not a mistake.
- Themed-ring awards retain existing rules. If a prompt completes both a ring
  and a five-clean group, add ordinary points, ring bonus and 50,000 once each.
  Every accomplishment amount is already included in the final score.
- Results list the actual earned names and amounts in massive text under the
  existing accomplishments section, for example MODEL MAYHEM +50,000. Preserve
  each earned occurrence; do not replace these with a generic Five-clean
  bonuses × N summary. Keep longest streak; remove multiplier/tier statistics.
  Keep the results reveal, keyboard replay and established visual language.
- Remove pause controls, Escape-to-pause and resume countdowns everywhere.
  Keep the initial 3,2,1 countdown. Escape may navigate menus but cannot freeze
  active play; do not silently turn it into an immediate round abort.
- Gameplay deadlines use elapsed monotonic time, not rendered-frame counts.
  Hidden/unfocused time advances solo prompts and round end. Reconcile elapsed
  boundaries on return, including missed prompt deadlines and the round end;
  do not grant extra time or a background scoring opportunity.
- Clear held-key state on blur/visibility loss. Return does not create fresh
  presses or accept keys that were already held. Existing chord semantics stay.
- Hidden presentation may stop rendering and mute/suspend audible playback to
  save resources; that is not gameplay pause. On return, resume appropriate
  round audio or results fade without restarting countdown/music selection.
  Preserve Music/Sounds preferences and full FX. Do not replay a backlog of
  missed celebration effects. Results reveal remains presentation-only and
  may wait until visible so its unskippable reward is actually seen.
- Version scoring/content rules. New personal bests, submissions and benchmark
  cohorts never mix directly with old multiplier scores. Existing audio
  preferences survive migration; no player character persistence is added.

### Local solo results

- Browser-local personal best plus last 20 completed solo results, partitioned
  by compatible scoring rules and duration. Include completion time, score,
  clean completions, errors, Timed Out, longest streak and awards as needed.
- Storage is optional and failure-tolerant. Corrupt/unavailable storage cannot
  stop play. Explain that clearing browser data loses history; no account or
  cross-device recovery. Do not use history as an identity or eligibility key.
- Offline or non-submitted rounds still appear locally. Never queue unbounded
  offline submissions or make local replay wait for an API.

### Shared solo result contract and trust

- Same-origin JSON service with logical operations: issue an eligible-round
  token, submit a completed round, read top 100, read benchmark summaries,
  set required qualifying initials/country, and owner removal.
- Start requests name supported mode, duration and content/scoring version.
  Service issues an unpredictable, expiring round token and records its issue
  time. Gameplay starts immediately even if token acquisition fails; such a
  round remains local. Never delay or replay a round to obtain eligibility.
- Completed submissions carry the token, totals, per-category exposures and
  the bounded per-prompt score/award summary necessary for validation, not
  raw keystrokes. Accept a token once atomically. Identical retries return
  the same accepted outcome and never duplicate a board row or sample.
- Reject unsupported versions/durations, invalid types, oversized arrays,
  nonfinite/negative numbers, impossible counts, impossible elapsed times,
  excessive scores and inconsistent category/award totals. Reconcile reported
  prompt identities/bases against the catalogue and cap speed awards. Validate
  ring/five-clean totals against possible clean completions. Server-issued
  elapsed constraints and expiry prevent immediate fabricated round finishes.
- This is proportionate plausibility checking, not proof of human play or
  cheat-proof execution. Do not claim otherwise or add raw input surveillance.
- Return accepted score, qualification and an opaque result identifier. Only
  a qualifying submission gets a short-lived capability to set initials and
  country; a public result ID alone cannot edit an entry. Optional naming
  failure must not invalidate an accepted score or block replay.
- Qualification presentation (updated2026-12-14): after the normal results
  reveal, play a dedicated big top100 celebration. Then require initials and
  country; no skip/anonymous choice in this flow. On save show a fresh board
  highlighting/animating the new named entry. Enter closes the board to the
  standard score page; a fresh Enter follows the existing replay path. Prevent
  held Enter or naming keystrokes leaking into replay. Temporary naming errors
  permit retry; expired/revoked/displaced eligibility must not trap local play.
- Initials are exactly three ASCII letters, normalized uppercase and checked
  against an owned offensive-initials list. Country is a stable allowlisted
  country code rendered with a label; no free-text location. Anonymous display
  remains for abandoned/unfinished naming sessions, not as a selectable
  qualification option. No names or chat fields.
- Owner removal uses a protected operator command/tool or deployment-provider
  access, never a client-shipped secret/public admin login. Remove an invalid
  submission from board and benchmark accounting, not just its visible label.
- Rate-limit token issuance, submissions, room creation/join and reconnects.
  Combine short-lived network-based limits with round/seat capabilities; do
  not treat an IP as a person or prohibit legitimate repeated runs. Body/message
  size limits, exact-origin checks, parameterized queries and generic errors
  apply at public boundaries. Do not log request bodies, tokens or raw inputs.
- Keep unavoidable transient network/security identifiers short-lived and
  outside permanent result rows. Document provider log settings, retention
  and deletion. No analytics/tracking dependency is required.

### Shared data and benchmark presentation

- Persist minimal anonymous completed-round summaries for rolling 30 days:
  result ID, accepted time, cohort/version, duration, score, completion/error/
  timeout counts, category clean counts/exposure, and moderation state.
  Token replay records and edit capabilities have independent short expiries.
- Retain top-100 display records separately until displaced, removed or rules
  change, even when their benchmark summary expires. Optional initials/country
  belong only to qualifying board records. No server-owned personal history.
- Sort by score descending, then earlier accepted time, then stable result ID.
  Top 10 prominent; remaining up to 90 compact on the same screen. Repeat
  qualifying runs can occupy multiple places; initials are not an identity.
- Compare only completed eligible 90-second solo submissions in the same
  content/scoring cohort. Battle and CPU results never enter these populations.
- Show overall score, formula/shortcut splits and finer existing catalogue
  classifications such as lookups/navigation. Assign each prompt one stable
  finest category; derive parent categories without double-counting within a
  chart. Freeze the taxonomy in the content version.
- Category performance is clean completions per minute spent actively working
  on that category, including mistaken/recovery/timeout work. Exclude initial
  countdown, success display hold and results reveal. Include hidden elapsed
  work and partial final-prompt exposure. Exposures must reconcile within the
  round duration. No exposure means no sample, not a zero.
- Use recent observed distributions with five shaded quintiles and a player
  marker, not a fitted normal distribution. Show submitted rounds/sample count
  and cohort/window labels. Each chart needs at least 100 eligible category
  samples; otherwise Benchmark building. Ties share placement. If quantile
  aggregation is approximate, label percentile estimates appropriately.
- Do not invent population data to fill a chart. The player's local result
  may be shown against the available valid population without claiming it was
  accepted into that population.
- Bound ingestion, queries and retention. Index ranking/expiry/cohort lookups;
  use cached benchmark aggregates and bounded batches for cleanup/rebuilds.
  Never scan all submitted history on each result screen or request. Define
  explicit app caps below provider limits before enabling public ingestion;
  when capacity is reached, refuse new shared work gracefully instead of
  accumulating an unbounded backlog. Preserve already accepted samples until
  their stated expiry; do not silently shorten the 30-day window.
- Free quotas can fail independently. Cached board/benchmark reads may show a
  timestamped stale snapshot; unavailable writes leave local results playable.
  Do not falsely report a shared submission as accepted.

### Battle entry, series and opponent lifecycle

- Enable the multiplayer menu entry when its playable CPU mode ships. Offer
  Computer opponent and Friend link, with keyboard navigation. No lobby or
  search. Keep the established arrows/Enter character-selection convention.
- Single, best-of-three and best-of-five formats; default best-of-three.
  Creator selects format before sharing. The invited player sees the format;
  only mutually ready, compatible clients may start. Two seats per room;
  reject extra joins clearly without disrupting current players.
- Random unguessable invitation, room-bound seat/reconnect capabilities and
  no sequential room enumeration. A link grants an unclaimed friend seat,
  not authority to replace an existing player. Expire an unused invitation
  after 30 minutes without a friend joining. Copy-link action has a keyboard
  route and selectable-text fallback for clipboard failure.
- Both select characters and press Enter to ready. Character/format changes
  clear readiness as appropriate; countdown begins only when both are ready.
  Each battle resets full health, clean progress and shared challenge schedule.
- Local player is always left; rival right, including score orientation. A
  series starts 0–0 between health bars, first to one/two/three battle wins.
  No point score or multiplier in the battle header.
- Between battles both press Enter to continue. After a series, Fight again
  keeps the current connection, characters and format, allowing changes,
  and starts a fresh series after both ready. No repeated invitations.
- Session-only human/computer win/loss counters; no individual saved records,
  lifetime series counter or database result history. Series score is temporary
  room state. Count only completed battles, never unplayed forfeit wins.
- Friend transport loss gets 10 seconds to reconnect while gameplay continues.
  Restore the authenticated same seat from a current authoritative snapshot;
  clear stale held keys. Explicit Quit commits departure immediately.
- After committed departure, no bot takeover. The remaining player continues
  the current battle against the departed player's non-advancing state until
  it finishes; then award series by forfeit, clearly distinguishing forfeit
  from numeric score. Do not fabricate attacks or remaining battle wins.
  A departed seat cannot silently return after forfeit is committed.
- Suggested funny copy: Friend quit. You win. Their excuses are still
  calculating. Explain the actual event; a service outage must not use it.
- If departure happens between battles, no new battle is invented: end the
  series by forfeit with no additional battle count. If both leave, clean up
  without inventing a remaining winner.
- Service/authority failure or quota exhaustion yields Connection lost — no
  result recorded for the unfinished battle, with solo/local CPU choices.
  Keep previously completed results. Lack of authority is not evidence that
  an opponent quit. If the client cannot confirm departure versus outage,
  use the no-result state rather than awarding itself a win.
- Local computer uses the same battle mechanics and explicit schedule, with
  one standard timing/error profile and cosmetic character selection. It has
  varied completion timing and occasional mistakes, with no hidden health
  advantage, rubber-banding or difficulty menu. Client simulates it locally;
  no ranking submission or room service. Exact timing parameters are tunable.

### Battle challenge and combat authority

- Share an explicit, versioned ordered schedule including catalogue IDs,
  scenario variants and prepared fixtures. A seed alone is insufficient when
  player-specific sampling paths differ. Generate bounded upcoming chunks and
  extend deterministically; untimed battle must not exhaust a finite deck.
- Players advance independently, never waiting for each other's answer. No
  opponent key-by-key stream. Preserve normal per-prompt deadlines/recovery/
  success hold; there is no overall battle timer.
- Friend-room authority owns schedule, deadlines, accepted completion order,
  health, clean progress, damage, series score and KO. Clients render input
  locally and send bounded sequenced progress claims. Validate current prompt,
  version, order, plausible timing and completion/error state. Reuse common
  combat logic in local CPU mode rather than inventing a second ruleset.
- Completion claims are not proof of human input. No raw keylog persistence.
  Duplicate sequence numbers cannot deal damage twice. Acknowledgements,
  authoritative revisions and reconnect snapshots repair gaps; reject stale,
  out-of-order, extra-seat or post-KO attacks. Bound payload and pending queues.
- Three deterministic ordinary damage strengths by execution-window class;
  longer formula work hits harder. Clean completion adds a modest capped
  bonus. Remove multiplier-based damage escalation. Every group of five clean
  completions triggers one special; miss/timeout resets its progress, incoming
  hits do not. Cosmetic randomness never changes damage or chooses a winner.
- Ring sampling and combat damage must not depend on one player's local bag.
  If themed runs occur, encode them in the shared schedule. A clean completed
  themed ring may contribute a bounded separate damage bonus, while the
  five-clean group is the special-animation trigger; do not launch duplicate
  signatures when both occur on one completion.
- Starting implementation tuning, not prototype demo values: 1,000 health;
  ordinary damage 15/25/40 for quick/ordered/formula windows; +5 when clean,
  +40 on a five-clean reward, +20 on completed flawless themed ring, maximum
  105 damage from one completion. Centralize these parameters. Tune with user
  play feedback toward roughly 2–3 minutes for evenly matched players; never
  turn that target into a battle time limit. Difficulty/character has no effect.
- Mistakes reset streak/ring but do not cost health directly. Incoming attacks
  cannot interrupt typing, obscure the prompt or change required keys.
- Apply accepted attacks in server order. First KO ends the battle; reject
  later attacks. Cosmetic in-flight projectiles cannot reverse KO. Very close
  finishes may reflect latency; do not imply rollback/frame-perfect fighting.
- Hibernating room operation is event/deadline driven, not a permanent 20fps
  server loop. Keep room state bounded and recoverable across hibernation.
  Expire unused invitations and abandoned ready/results rooms. Use inactivity
  cleanup when both players stop participating; active battles have no timer.
  Room count, creation rate and idle retention must be explicitly capped before
  public enablement. Cleanup due to service/resource failure creates no result.

### Approved battle presentation

- Arena above the accepted solo-proportioned sheet/input workbench, compact
  shared checklist beside it. Keep larger avatars and independent side effects.
  Rejected side-flanking, bottom-arena and right-arena layouts stay discarded.
- Six checklist rows, no scrolling; after enough progress, three previous,
  current and two upcoming. Both columns use matched/playing/next states in
  the same numbered list, with the legend immediately under PATTERNS.
- Rival offscreen behind: -n in the topmost rival cell; ahead: +n in the bottom
  rival cell. n is relative to local current position, not window boundary.
  No separate gap footer or redundant same-order subtitle.
- Keep redundant captions removed: names under avatars, tiny challenge labels
  under health, Same Deck under VS, bottom clean-hit strip, input THEMED RUN
  decoration and points header. Health labels already identify characters.
- Five segments under each health bar, left/right aligned. A full group triggers
  an original two-second signature with a tailored travelling extension:
  shockwave, card fan, blade, grid cage, sound rings, clones or character gadget.
  Preserve the approved mapping/identity for all eight characters' moves.
- Never translate the whole avatar across the arena. Both projectiles may run
  simultaneously. No defender recoil or interruption of its own celebration.
  No edge-on fake 3D inversion. Duplicate avatars get alternate costume/equipment
  colours while retaining skin tones and reference identity.
- Show special damage number/callout on arrival, not launch. Health/KO remain
  authoritative immediately; visual travel is presentation only. Resolve KO
  effects before results without accepting further gameplay damage.
- Randomize signature and battle message without immediate per-player repeat,
  independently of sampling/damage. Use the approved battle pool:
  CELLSTRIKE; GRIDBREAKER; RANGE RUPTURE; DIRECT HIT; CRITICAL CELL;
  FULL SHEET FORCE; ABSOLUTE IMPACT; REFERENCE WRECKER; PIVOT PUNCH;
  ARRAY ASSAULT; COLUMN CRUSHER; ROW REAPER; SHEET SHATTER; HARD RECALC;
  WORKBOOK WALLOP. Messages occur on specials, not every ordinary completion.
  Do not reuse solo FORMULA FRENZY as battle hit copy.
- Preserve always-on full FX, automatic scene/palette rotation, renderer bounds,
  audio preferences and failure fallback. Battle music starts with countdown,
  stays through gameplay and fades at battle end. Repeated Enter/ready input
  must not leak into the first challenge. No announcer voice asset required.

### Owner configuration artifacts

- Separate detailed TXT guides for account/Free-plan verification and domain,
  GitHub credentials/checked publishing/restoration, D1/result configuration
  and moderation, and friend-room configuration/quotas/operations.
- Each guide states prerequisites, precise actions/settings/commands, secret
  locations without values, expected outcomes, cheap checks, common failures,
  recovery and how to disable the online feature. Explain why each material
  step exists. Make guides independently usable rather than chat-dependent.
- Verify actual current provider configuration during implementation. Do not
  invent an account ID, domain, registrar, DNS record or activated product.
- Optional separate conceptual resource: Harvard CS50 Web, Scalability and
  Security, Brian Yu, approximately 1h28, https://youtu.be/6PWTxRGh_dk . Official
  course source verifies the link and length. It is not a Cloudflare setup
  tutorial or permission to enable paid autoscaling. No separate lesson app.

## Testing Decisions

- Owner confirmed lightweight split during specification: cheap event/clock
  tests, small request/message authority checks, user handles all browsers.
- Prefer existing highest-level round/session reducer seams with controlled
  clocks and randomness. Verify observable scores, progress, accomplishments,
  focus-time behaviour, menu/readiness/replay and terminal states. Existing
  recognition/sampling/ring tests are prior art; do not mirror helper functions.
- Extend character reaction/playback and audio lifecycle tests only where new
  triggers, simultaneous attacks, hidden-time reconciliation or battle ending
  change behaviour. Existing accepted geometry/motion asset checks remain.
- New backend boundary: invoke request/room-message handlers with a fake clock
  and isolated temporary storage. Exercise visible contracts: atomic duplicate
  submission, invalid inputs, board ties/expiry, benchmark sample thresholds,
  moderation, quota failures, ready/countdown, independent progress, duplicate
  damage, first KO, reconnect grace, departure/forfeit and same-room rematch.
  Share fixtures across local combat and room tests; avoid per-helper suites.
- Small deterministic CPU simulations establish the same combat rules and
  bounded approximate pacing. This is not a load test or proof of player feel.
- Test elapsed-time jumps directly; do not simulate long waits in real time.
  Test cached/disabled services without network load or provider quota abuse.
- Standard type/build/static-asset audits and existing CI remain release gates.
  Deploy smoke requests verify assets, version and narrow service wiring;
  they do not claim browser gameplay validation.
- User checks fullscreen appearance, keyboard feel, audio, accomplishments,
  two-device friend flow and simultaneous special readability. Provide concise
  per-stage pass criteria. No agent browser automation, screenshots, viewport
  sweeps, browser matrices, heavy test harness or performance project.

## Out of Scope

- Player accounts/login, cross-device profiles, persisted battle histories,
  unique-player rankings or an enduring public battle win leaderboard.
- Public matchmaking/lobby, automatic computer fill/takeover, chat, spectators,
  tournaments, more than two players, or computer difficulty selection.
- Other solo durations in this first delivery; comparison of battle with solo
  points; importing old multiplier results into the new cohort.
- Paid overages, automatic paid expansion, guaranteed viral availability,
  monetization/donations, strong anti-cheat or proof of human play.
- New character art, fake-3D inversion, defender recoil, pause/FX controls,
  manual scene selection, half-screen/mobile QA or new Excel curriculum.
- Provisioning/purchasing services or publishing the game during specification.
- Merging throwaway prototype/research branches into production.

## Further Notes

- This specification consolidates the accepted wayfinder decisions. It is
  published for review before implementation tickets; status is ready-for-agent
  as required by the tracker, not a claim of completed owner review or release.
- Current accepted runtime remains release35. Existing prototype source and
  later ADR decisions take precedence over old exploratory lobby/takeover and
  tiered-multiplier notes. Production implementation is a rewrite at the agreed
  seams, not a prototype merge.
- Initial combat numbers are explicit tunable implementation defaults rather
  than a claim of measured balance. Resource caps, token expiry, schema/index
  migrations, precise route names and SDK compatibility must be concrete in
  the relevant implementation tickets before those services are exposed.
- Provider quotas and plan eligibility were researched, not provisioned. Setup
  rechecks them. Alerts do not replace a genuinely non-billable configuration.
- Keep working artifacts lean, extract durable facts before purging active
  planning, and retain asset/license provenance. Supporting guides use TXT;
  this Markdown spec is the active local-tracker exception.

Qualification failure recovery2026-12-14: server validation errors keep the
required naming form open for correction. Service/network failure offers retry
and an explicit return to local results; healthy naming has no skip. Expired,
revoked or exhausted naming access explains the failure before returning.
Replay is blocked only during the bounded pending submission/qualification
flow, never during gameplay.
