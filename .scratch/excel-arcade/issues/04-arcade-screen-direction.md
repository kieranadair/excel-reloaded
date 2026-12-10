# Choose the arcade screen and feedback direction

Type: prototype
Status: resolved
Blocked by: None

## Question

Which screen composition and visual language make the always-visible command, illuminated keys, avatar, effects and changing sheet readable at high speed? Explore distinct visual directions with the human, including a representative success/streak state. Preserve intense arcade energy and consider configurable motion/flashing and audio. Decide the direction, not the final production UI.

## Prototype for review

Three structural variants live in [the throwaway visual prototype](../prototype/index.html): A Combo Arena (balanced avatar/sheet), B Redline Circuit (central command with racing telemetry), C Grid Overdrive (sheet-dominant with side avatar).

Run: `python -m http.server 3000 --bind 0.0.0.0 --directory .scratch/excel-arcade/prototype`

Use `?variant=A`, `?variant=B`, or `?variant=C`; bottom arrows and left/right keys switch variants. Trigger Super Move applies percentage formatting, lights keys and demonstrates avatar/callout effects. Sound is an optional generated cue, not the proposed soundtrack. Timer and points are illustrative; no gameplay balancing or Windows shortcut support has been validated.

Verified in headless installed Chromium: all variants load without JavaScript errors, button illuminates three keys and changes the sheet to percentage values, URL switching wraps C to A, and A has no horizontal overflow at 390px. Screenshots captured alongside the prototype. This is a local asset because no Git repository/remote exists; do not promote it directly into production.

Awaiting human visual choice; ticket remains claimed and unresolved.

## Human feedback — first revision

User prefers B (Redline Circuit), with command, keys and avatar occupying the left half, and a larger, more visible spreadsheet on the right so changes are obvious. Revised B to an equal-width split with a compact power strip on the left, a larger finance sheet on the right, prominent selected cells and formula bar. Awaiting review of the revised prototype; preference is recorded, not final acceptance.

## Human feedback — compact arena revision

User finds the split works better when the game occupies half a monitor: at full monitor width, looking between avatar and sheet causes excessive eye travel. Requested a spreadsheet fading into the background behind the avatar. Revised B with a centred, width-capped play area and a faint, fading copy of the current sheet behind the avatar, keeping the main sheet readable alongside. The background layer is decorative and follows the same formatting state. Awaiting review; ticket remains unresolved.

## Answer

Accepted: B / Redline Circuit with a compact centred arena, command and always-visible key prompts on the left, a clear larger financial sheet alongside, and a faint matching sheet fading behind the avatar. Preserve racing-HUD energy and intense arcade feedback. Final user request: increase vertical use and separate the avatar effects from the command/keys. The prototype now has a taller desktop arena, a deeper avatar zone, and effects contained within that zone so they cannot draw over keys. User approved moving on; no additional visual approval gate required.

[Prototype source](../prototype/index.html), variant B, is the primary local design artifact. No Git repository/remote is configured, so retain this as a throwaway local prototype. This decision selects composition and feedback placement; final art, soundtrack, exact music licensing and production animation work remain open.
