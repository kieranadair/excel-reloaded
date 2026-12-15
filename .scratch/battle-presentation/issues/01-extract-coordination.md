# Extract battle presentation coordination

Status: ready-for-agent
Type: refactor
Completion: implemented; review pending
Blockers: none
Spec: ../spec.md

Acceptance: battle screen uses the new module for effect queue, paired moves,
visible clock and KO/result gate; existing timing/focus/combat behaviour is
preserved and focused tests exercise those ordering rules through its interface.

Checks: 253 game tests across 30 files pass, including five new presentation
tests. TypeScript, root/prefix builds, offline asset audits and hygiene pass.
Browser checks not performed. Evidence: docs/evidence/battle-presentation-cleanup.json.
