# Friend-link battle authority and private preparation

Status: ready-for-human
Type: feature
Scope: bounded anonymous invitation/create/join, two seats, character/ready setup,
shared explicit schedule, sequenced completion/miss claims, server-owned health,
deadlines and KO. Reuse battle rules and approved arena. Invitations expire30min.
No raw keys stored/sent. Local inputs render immediately; authoritative snapshots
repair progress. No accounts, lobby, bot takeover or solo-ranking writes.
Blockers:03/08/09/13 implemented; owner authorizes next ticket.
Delivery boundary: feature disabled in production until12. Separate Free-only
local/private configuration and exact setup guide; no provisioning/paid changes.
11 owns formats/series/rematches;12 owns reconnect/forfeit/public release caps.
Verification: agreed cheap request/message/event-clock seams, TypeScript/build;
owner handles any browser checks. Reject invalid origin/capability/version,
extra seats, replayed/out-of-order claims and impossible completion timing.
Completion: implemented45a081b, review fix e5b152a.234tests/28files fullcheck
passed; production/private config dryruns passed.27focused+TS afterfix passed.
Spec review keyboard copying fixed/reviewed; standards admission-effect risk
fixed/reviewed; both axes clear afterfix. No browser/provider checks or public friend activation.
Owner action: none required now; optional local guide08.11next.

Publication49421679318 checks passed; upload rejected10021: existing cosmetic
PRNG initialised during Worker module import. Fixedbeefb3f lazy entropy, real
Worker import/status regression.37focused+TS passed; both reviewers clear.
Published31a1c55/run49449946404: checks/deploy/publish succeeded.235tests.
Live capability enabled:false. No Cloudflare account/configuration change.
