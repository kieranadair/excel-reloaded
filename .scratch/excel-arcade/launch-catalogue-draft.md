# Finance-focused launch catalogue — draft for user review

Status: proposed, not approved. Replaces the generic-first suggestion with practitioner-informed model operations. See [follow-up evidence](research/finance-practitioner-followup.md) and [initial Edge evidence](research/windows-edge-first-pass.md). Family count is a curriculum grouping, not a promise about the number of independently implemented prompts.

## Recommended 23 families

1. Number formatting
2. Percentage formatting
3. Currency formatting
4. Bold
5. Outline border
6. Fill Down
7. Fill Right
8. Paste Special — values / formats / formulas
9. Jump to data edge — directional variants
10. Select to data edge — directional variants
11. Select entire row / column
12. AutoFit columns
13. Accounting format
14. Freeze panes
15. Toggle gridlines
16. Group / ungroup detail rows or columns
17. Trace precedents / dependents
18. Toggle AutoFilter
19. Insert rows / columns
20. Delete rows / columns
21. Cycle reference anchoring (F4 in formula context)
22. AutoSum
23. Navigate worksheet tabs

## Approval and evidence gates

Recommend 20–25 families as a provisional scope, specifically the 23 above, rather than dropping F4, AutoSum and tab navigation merely to hit 20. Exact ribbon letters, structural action contexts, menu confirmation steps and browser capture need explicit per-variant validation. The original 12-test Edge pass does not certify these additions. English UI/US keyboard is still a proposed baseline, not approved language/layout coverage. Failed or inaccurate prompts must not enter a release pool.

## Later candidate content

Go To Special constants/blanks, inspect/evaluate formulas, rename/colour tabs, zoom, pivots, Data Model and data tables. Formula-writing prompts are now explicitly in first-release scope per user correction. Candidate functions from the user: XLOOKUP, INDEX/MATCH, SUMPRODUCT, SEARCH, LEFT/MID/RIGHT, IFERROR, ISERROR, COUNTBLANK, SUMIF/AVERAGEIF and related conditional functions, MAX/MIN/AVERAGE, and logical expressions. Exact selection and prompt design remain open.

## Corrections to practitioner shorthand

Ctrl+- is deletion; Ctrl+Shift+- removes an outline border. Ctrl+F opens Find; Replace is Ctrl+H. F5 opens Go To, not constants selection by itself. Tracing arrows and navigating to referenced cells are separate tasks. Legacy Alt,E,S Paste Special access remains useful, with full completion and confirmation explicitly modelled.

## Formula prompt proposal — narrowed after user feedback

User wants a small number of formulas that earn their place alongside power-user shortcuts. SUM is covered by AutoSum (Alt+=), not a separate typed SUM challenge. AVERAGE, MIN, MAX, SUMIF and COUNTIF are acceptable candidates per user feedback. XLOOKUP is proposed as the single lookup representative; do not also add INDEX/MATCH merely for coverage. XLOOKUP inclusion is still awaiting agreement. IF/IFERROR, SUMPRODUCT and text functions are not part of this narrowed proposal.

Use short, finance-relevant staged expressions, with target input always visible, formula text appearing as entered, sheet references highlighted, and Enter committing the staged result. Examples must require deliberate range/criteria use rather than arbitrary long typing. Exact prompt patterns, supported editing/navigation and mix with shortcuts remain scoring/input-design decisions.

## Confirmed formula coverage and keyboard reference selection

User approved six typed functions: AVERAGE, MIN, MAX, SUMIF, COUNTIF and XLOOKUP. SUM remains AutoSum via Alt+=; avoid duplicate INDEX/MATCH coverage. Formula prompts must combine typing with keyboard cell/range selection rather than requiring manually typed lookup-cell addresses. Show the growing formula and highlight referenced sheet cells/ranges. Include F4 reference locking in appropriate challenges; cycle through Excel reference modes rather than treating F4 as an unconditional lock toggle. Exact reference-selection/edit-mode behavior, movement paths, permitted alternatives, corrections and scoring remain to specify and validate.
