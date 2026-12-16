# 03: Keyboard naming and public score publication

**What to build:** Qualifiers can enter initials and country without clicking, correct earlier stages, publish a named Hall of Fame entry or skip directly to their private results without affecting anonymous benchmark collection.

**Blocked by:** 01: Home, branding and Hall of Fame page.

Status: ready-for-human
Type: feature
Completion: Implemented and independently reviewed
User acceptance: Breakdown approved; keyboard form appearance/feel pending

## Acceptance criteria

- [x] Keep qualification celebration; use YOU’RE IN THE HALL OF FAME and the exact congratulatory naming copy in the spec. Action is CONTINUE.
- [x] Initials are three active cells in one logical uppercase field with existing validation/blocklist. Three letters auto-advance; Backspace edits. Left/Right moves stages and Right requires a complete current stage, preserving earlier values.
- [x] Country search uses case-insensitive English prefix matches against the existing allowlist. Empty/zero/more-than-five matches do not advance; show concise correction/narrowing feedback. One to five matches shows bounded suggestions; Up/Down only operates that list.
- [x] Enter confirms a highlighted country. One remaining match auto-selects and advances to CONTINUE. Backspace reopens editing without immediately trapping the user in the same auto-selection; preserve the query for correction.
- [x] Only fresh Enter on CONTINUE publishes once. Country confirmation cannot fall through to submission; duplicate requests, late promises and validation/service errors cannot hijack later screens.
- [x] Esc during editable naming skips publication and Hall of Fame and goes straight to individual results. Anonymous summary ingestion and local history remain independent; skip does not truncate the qualification celebration.
- [x] Unpublished/legacy unnamed candidates never appear in public rankings or evict named rows. Change the real acceptance/publication boundary, not merely the displayed filtering. Recheck rank and deterministic ties atomically at naming, preserve moderation and bounded capability expiry, and return a fresh named board with highlighted saved row.
- [x] Preserve existing named entries and anonymous summaries, handle displacement/concurrent naming/retry honestly, and use a narrow migration only if needed. No D1 rollback, new account or unbounded candidate table.
- [x] Use meaningful combobox/listbox focus semantics with the agreed arcade exceptions documented in the spec; all error/expiry/recovery actions work by keyboard. Esc from the published board returns to results.

## Verification

Extend qualification state/event tests and existing production-SQL request tests for correction, skip, no fallthrough/double save, concurrent naming, displaced/legacy unnamed candidates and unchanged anonymous summaries. No browser checks by agents.

## Scope and traceability

Implements parent spec user stories 11, 12, 13, 14, 15, 16, 17, 18, 19, 21, 22. Parent spec and ADR0019 govern exact copy and behavior. No prototype gate. Existing full-screen, cheap-check, owner-browser and Free-only constraints apply.

## Implementation evidence

Existing token rows hold bounded candidates; anonymous acceptance no longer
writes/prunes the board. Publication rechecks eligibility/rank/cohort in an
atomic insert/prune/snapshot batch, preserving first names across retries.
Legacy unnamed rows are filtered and bounded cleanup removes them. No schema
migration, new binding or account. Summary/history retention is unchanged.

Qualification reducer owns field progression, bounded country suggestions,
correction, fresh-key save/skip and request-generation recovery. UI caches
one promise per save attempt, ignores obsolete replies and carries held keys
back to session navigation. Shared initials moderation is unchanged.

46 focused event/request/client/benchmark tests passed; TypeScript passed.
Integrated checks passed:268 game tests across29files, assets/tools, root
and prefix builds and offline audits. Standards/spec reviews against5e1b30e
throughfd1abd8 each returned0 findings. Published by workflow49685751654;
check/deploy/publish all succeeded. Durable evidence:
docs/evidence/flow-refinement.json, ticket03. No database migration needed. No agent browser checks.
Owner check: initials → Au → arrows/Enter → CONTINUE; automatic Australia
selection/correction with Backspace; Esc skip; save → highlighted board → Esc.
