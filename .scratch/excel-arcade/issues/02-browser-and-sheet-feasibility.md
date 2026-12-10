# Establish browser input and spreadsheet simulation feasibility

Type: research
Status: resolved
Blocked by: None

## Question

What can a Windows desktop browser reliably capture for Excel chords and Alt ribbon sequences, and what lightweight approach can produce convincing spreadsheet feedback without a backend? Cite official browser/platform and library sources; identify unsafe or uncapturable shortcuts, focus/key-release/sequence concerns, browser support and licensing. Compare a small custom simulation with suitable existing components. Distinguish documentation from behaviours requiring tests on Windows. Recommend a feasibility validation plan, not a production implementation.

## Answer

Recommend a small custom sheet simulation and ordinary DOM keyboard capture with a curated, Windows-tested shortcut pool. Bare-Alt ribbon paths are an early feasibility gate; Keyboard Lock is optional JavaScript-fullscreen enhancement and cannot guarantee OS-reserved input. Compare Glide Data Grid (MIT), React Data Grid (MIT), and Handsontable (commercial/personal-evaluation terms). Documented behavior, conflicting Chrome permission guidance, untested Windows risks and a bounded validation matrix are separated in [browser and sheet findings](../research/browser-and-sheet.md). No runtime tests or production code were performed.
