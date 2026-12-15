# Battle series and same-connection rematches

Status: ready-for-human
Type: feature
Scope: single/best-of-three/best-of-five, defaultthree; host chooses before
sharing; local CPU uses same series rules. Temporary0–0 score between health
bars, own seat left. Count only completed battle wins/losses in visit records;
draw no score change/replay undecided round. Full health/new schedule each
battle. Both friends Enter between battles; Fight again retains connection,
characters/format with optional changes. Changes invalidate readiness; reject
stale prior-battle claims. Preserve finishing clock/fresh-key gating and audio.
No persistent battle records, accounts, solo result writes, bot takeover.
Blockers:10 implemented/published.12 retains reconnect/forfeit/public activation.
Verification: cheap event/clock and room-message tests, TS/build. Browser owner.
Completion: implemented0d06817; reviewfix9cbb49c.239tests/29files fullcheck
passed before review;31focused+TS after review fix. Explicit host format
messages and pending selection reconciliation fix format/readiness races.
Both spec/standards rereviews clear. Published3d2ddd2/run49452909371;241tests/fullCI and deploy passed.
Live friend capability enabled:false. Owner CPU visual check pending; no browser checks.
No owner provider changes.12next.
