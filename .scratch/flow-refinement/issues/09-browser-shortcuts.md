# 09: Browser-conflicting shortcuts

**What to build:** Worksheet-navigation challenges no longer send players to a different browser tab; retain them only if a small reliable fix is established, otherwise remove them coherently.

**Blocked by:** None (can start immediately).

Status: ready-for-human
Type: bug
Completion: Implemented, independently reviewed and published
User acceptance: Breakdown approved; implementation review pending

## Acceptance criteria

- [x] Investigate the reported Ctrl+PageUp/PageDown conflict and all relevant catalogue variants and run references. Do not treat preventDefault or synthetic-key tests as proof of native interception reliability.
- [x] Unless existing evidence establishes a cheap supported fix, remove the affected worksheet-navigation entry/variants and linked uses. No interception subsystem, replacement reserved shortcut or agent browser exploration.
- [x] Update content counts, headlines/fixtures/run references, sampling and content compatibility together. Preserve valid five-distinct-challenge themed runs and sampling fairness.
- [x] If content changes, update content/cohort version and server validation coherently; preserve stored scores/local history separation and honest benchmark availability. Do not mix incompatible content, delete old history or roll D1 data back.
- [x] Absorb the existing parked report as source evidence and resolve its completion record when finished, without creating duplicate independent implementations.

## Verification

Extend cheap catalogue/run/sampling and request/version checks for the real changed behavior; typecheck and release audits as appropriate. Native browser confirmation remains owner-owned if a retention fix is proposed.

## Scope and traceability

Implements parent spec user stories 10. Parent spec and ADR0019 govern exact copy and behavior. No prototype gate. Existing full-screen, cheap-check, owner-browser and Free-only constraints apply.

## Implementation and owner clarification

Owner report: Ctrl+PageUp/PageDown switches Chrome/Edge tabs instead of
completing worksheet navigation. No established reliable supported interception
fix; both variants and their fixtures, headline and run mapping removed.
Catalogue54/39shortcuts/27shortcut families; finance-54-v1 feeds shared result
cohort/validation and battle schedule/protocol. Existing ring/sampling tests
pass. Scoring unchanged. Parked report absorbed, not implemented separately.

Owner: “Older scores are just me testing at this point, we’ll wipe them later
so don’t fix around them”. Keep existing score cleanup unchanged; no
preservation/migration machinery or database wipe. Local storage/benchmarks
retain existing version separation and population-building behavior.

Focused100 tests and typecheck passed. Catalogue absence/count assertions
failed before removal and passed after. No agent browser/native checks.

Full check:280tests/31files, assets/tools/typecheck/root+prefix audits passed.
Spec/standards reviews:0 findings each. Source 6c931075dce19600e81c2d4a6c3e1348498149e1
published via workflow 49726071784; check/deploy/publish step success.
