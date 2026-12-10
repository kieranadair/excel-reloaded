# Windows Edge input check — first-pass evidence

Source: [original uploaded JSON](windows-edge-input-check.json). Captured 2026-12-09T04:13:15Z. User reports Windows and Edge. User agent reports Edge 158 on Windows; Windows NT 10.0 does not distinguish Windows 10 from 11. Setup field is empty, so actual Windows version, keyboard layout, policies and extensions are unrecorded.

## Results

All 12 completed results were marked clean by the human, with no reported side effects. Each has the expected trigger key(s), matching modifiers for chords, delivered key releases, and canceled default actions. Every captured key event is outside fullscreen. This is one successful attempt per shortcut on one setup, not a browser-wide compatibility guarantee.

| Shortcut | Human verdict | Non-repeated keydown order | Matching releases |
|---|---|---|---|
| Ctrl + B | human-observed-clean | ControlLeft, KeyB | Yes |
| Ctrl + Shift + 5 | human-observed-clean | ControlLeft, ShiftLeft, Digit5 | Yes |
| Ctrl + Shift + 1 | human-observed-clean | ControlLeft, ShiftLeft, Digit1 | Yes |
| Ctrl + D | human-observed-clean | ControlLeft, KeyD | Yes |
| Ctrl + ArrowDown | human-observed-clean | ControlLeft, ArrowDown | Yes |
| Ctrl + Shift + ArrowDown | human-observed-clean | ControlLeft, ShiftLeft, ArrowDown | Yes |
| Shift + Space | human-observed-clean | ShiftLeft, Space | Yes |
| Ctrl + Space | human-observed-clean | ControlLeft, Space | Yes |
| F2 | human-observed-clean | F2 | Yes |
| F4 | human-observed-clean | F4 | Yes |
| Alt, H, A, C | human-observed-clean | AltLeft, KeyH, KeyA, KeyC | Yes |
| Alt, H, D, C | human-observed-clean | AltLeft, KeyH, KeyD, KeyC | Yes |

## Findings

- Both ribbon sequences delivered Alt down/up followed by the complete letter sequence. No focus-loss event is recorded. This is positive evidence for ordinary-tab sequential ribbon capture on this Edge setup, without fullscreen or Keyboard Lock.
- Percentage and number-format inputs produce `key: %` / `key: !`, with physical `code: Digit5` / `Digit1` and Ctrl+Shift set. Matching must account for this distinction.
- Modifier auto-repeat appears on three tests. Ignore repeated keydowns for scoring; it is not extra shortcut input or a failure.
- The `unfinished` export repeats the last already-recorded Alt,H,D,C trial because of the checker export structure. It is neither a thirteenth result nor a missing test.
- User-observed clean verdicts supply side-effect evidence; `prevented: true` alone would not prove the browser had no side effect.

## Remaining validation

Repeat trials and rapid input, held-modifier carry-over, focus loss/recovery, actual game handler integration, target keyboard layout, remaining candidate shortcuts and Chrome are untested. F2/F4 evidence is keyboard delivery, not proof of the simulated Excel effect. Fullscreen/Keyboard Lock was unnecessary for these attempts and is not validated.

This first pass reduces the major ribbon-input feasibility risk. Continue planning with these 12 as observed candidates, while retaining broader Windows validation as an explicit release gate rather than silently generalising.
