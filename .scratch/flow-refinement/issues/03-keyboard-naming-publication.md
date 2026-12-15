# 03: Keyboard naming and public score publication

**What to build:** Qualifiers can enter initials and country without clicking, correct earlier stages, publish a named Hall of Fame entry or skip directly to their private results without affecting anonymous benchmark collection.

**Blocked by:** 01: Home, branding and Hall of Fame page.

Status: ready-for-agent
Type: feature
Completion: Not started
User acceptance: Breakdown approved; implementation not yet reviewed

## Acceptance criteria

- [ ] Keep qualification celebration; use YOU’RE IN THE HALL OF FAME and the exact congratulatory naming copy in the spec. Action is CONTINUE.
- [ ] Initials are three active cells in one logical uppercase field with existing validation/blocklist. Three letters auto-advance; Backspace edits. Left/Right moves stages and Right requires a complete current stage, preserving earlier values.
- [ ] Country search uses case-insensitive English prefix matches against the existing allowlist. Empty/zero/more-than-five matches do not advance; show concise correction/narrowing feedback. One to five matches shows bounded suggestions; Up/Down only operates that list.
- [ ] Enter confirms a highlighted country. One remaining match auto-selects and advances to CONTINUE. Backspace reopens editing without immediately trapping the user in the same auto-selection; preserve the query for correction.
- [ ] Only fresh Enter on CONTINUE publishes once. Country confirmation cannot fall through to submission; duplicate requests, late promises and validation/service errors cannot hijack later screens.
- [ ] Esc during editable naming skips publication and Hall of Fame and goes straight to individual results. Anonymous summary ingestion and local history remain independent; skip does not truncate the qualification celebration.
- [ ] Unpublished/legacy unnamed candidates never appear in public rankings or evict named rows. Change the real acceptance/publication boundary, not merely the displayed filtering. Recheck rank and deterministic ties atomically at naming, preserve moderation and bounded capability expiry, and return a fresh named board with highlighted saved row.
- [ ] Preserve existing named entries and anonymous summaries, handle displacement/concurrent naming/retry honestly, and use a narrow migration only if needed. No D1 rollback, new account or unbounded candidate table.
- [ ] Use meaningful combobox/listbox focus semantics with the agreed arcade exceptions documented in the spec; all error/expiry/recovery actions work by keyboard. Esc from the published board returns to results.

## Verification

Extend qualification state/event tests and existing production-SQL request tests for correction, skip, no fallthrough/double save, concurrent naming, displaced/legacy unnamed candidates and unchanged anonymous summaries. No browser checks by agents.

## Scope and traceability

Implements parent spec user stories 11, 12, 13, 14, 15, 16, 17, 18, 19, 21, 22. Parent spec and ADR0019 govern exact copy and behavior. No prototype gate. Existing full-screen, cheap-check, owner-browser and Free-only constraints apply.
