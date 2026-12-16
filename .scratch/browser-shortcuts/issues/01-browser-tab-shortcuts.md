# Browser tab shortcuts interrupt worksheet challenges

Status: ready-for-human
Type: bug
Completion: implemented by flow-refinement09; full checks/review/publication pending
Blockers: none; included in .scratch/flow-refinement/spec.md

## Report

Owner reports Ctrl + Page Up / Page Down switches browser tabs in Chrome/Edge
instead of completing the worksheet-navigation challenge.

## Approved scope

Locate affected catalogue entries and themed runs. Establish whether the
browser shortcut can reliably be prevented with a small cheap change. If not,
remove affected challenges and linked uses; owner approved this fallback during
flow refinement. Do not build a browser-interception subsystem.
Keep scoring/content compatibility in mind if changing the catalogue.

## Acceptance

- Resolve the reported browser-tab conflict without teaching a false Excel shortcut.
- Update affected catalogue/run references and compatibility identifiers if needed.
- Use cheap automated checks; any native/browser verification stays owner-owned.

## Scope separation

Originally parked during the completed battle-effect cleanup. Owner has now
reactivated it in the keyboard-only flow refinement specification. That earlier
cleanup remains complete; no challenge runtime changes have yet been made.

## Resolution

Absorbed into .scratch/flow-refinement/issues/09-browser-shortcuts.md.
Removed both reserved worksheet-navigation scenarios and linked content;
finance-54-v1 separates compatibility. No independent implementation remains.
Owner waived special preservation of older shared test scores; wipe deferred.
