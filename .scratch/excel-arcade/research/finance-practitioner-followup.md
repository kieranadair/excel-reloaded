# Finance practitioner shortcut follow-up

Research: 2026-12-09. Bounded primary-source check of practitioner suggestions; Windows desktop Excel, English UI and US keyboard assumed. This is documentation research, **runtime untested** in Excel or Windows Edge. Recommendations reflect finance relevance and visible simulation payoff, not measured popularity. Commas indicate sequential input; plus signs indicate held chords, with punctuation normalised to physical US keys where needed.

## Findings and confidence

| Candidate | What the fetched Microsoft sources establish | Content decision |
|---|---|---|
| AutoFit `Alt,H,O,I` | Home > Cells > Format > AutoFit Column Width is documented [A]. The accessibility sorting page actually prints `Alt+H,O,I` but labels it **Open the Format Cells dialog box**, conflicting with the command route [F]. Therefore this is not clean primary-source verification of the exact AutoFit KeyTips. | High-value candidate; proposed exact sequence needs target-build check. Seed truncated labels and selected columns. Record the source inconsistency rather than quietly treating it as verification. |
| Accounting `Alt,H,K` | No exact sequence verified in this bounded fetch. Windows reference documents `Ctrl+Shift+$` as **Currency**, not Accounting [S]. | Prefer finance-relevant Accounting as provisional addition, but verify KeyTips and whether it directly applies the default format versus opens a choice. Currency remains separately supported. |
| Freeze panes `Alt,W,F,F` | View > Freeze Panes > Freeze Panes is documented; freezes rows above and columns left of selected cell [Z]. Exact letters not printed in fetched source. | Action verified, path unverified. Start unfrozen at B2 and demonstrate persistence during simulated scrolling. Existing frozen state changes endpoint to Unfreeze. |
| Gridlines `Alt,W,V,G` | View > Show > Gridlines checkbox toggles worksheet gridlines [G]. Exact letters unverified. | Action verified, path unverified; visible payoff and sensible financial-model fixture. Distinguish gridlines from cell borders. |
| Filter `Alt,H,S,F` versus `Ctrl+Shift+L` | Windows screen-reader instructions explicitly document `Ctrl+Shift+L` to turn AutoFilter dropdowns off/on [F]. `Alt,H,S,F` not verified here. | Prefer the verified chord. Completion means arrows toggled, **not** that a specific criterion has filtered records. Seed a plain rectangular range with headers. |
| Group / Ungroup `Alt+Shift+Right` / `Alt+Shift+Left` | Not verified by fetched worksheet primary sources. The expected old outline URL redirected to **PivotTable grouping**, which is different and cannot verify worksheet row/column outlining [O]. | Retain as strong follow-up candidates, explicitly provisional. Preselect entire detail rows or columns; partial cell selection may require a row/column choice. Group/ungroup are separate actions within one family. |
| Trace precedents `Alt,M,P`; dependents `Alt,M,D` | Formulas > Formula Auditing > Trace Precedents / Trace Dependents and their tracer arrows are documented [T]; exact KeyTips unverified. Precedents supply an active formula; dependents consume an active value. | High-value visual family, with exact letters awaiting runtime validation. Seed same-sheet direct references; cross-workbook tracing adds open-workbook and navigation constraints. |
| Jump/select references `Ctrl+[` / `Ctrl+]` | Not established for Windows by this fetched Windows shortcut section. Similar entries in the same overall page occur in **Mac** content, so do not borrow those as Windows evidence [S]. | Keep distinct from tracing: selecting/navigating reference cells is not drawing arrows. Exact Windows behavior and cross-sheet handling need a dedicated check. |
| Insert `Ctrl+Shift++`; delete `Ctrl+-` | Windows table explicitly documents Insert dialog and Delete dialog [S]. On US main keyboard, physical insert chord is `Ctrl+Shift+=`; the displayed `+` is the shifted equals key. | Correct erroneous `Ctrl+Shift+-`: that removes an outline border (`_`), **not deletion** [S]. Preselected full rows/columns can alter insertion/deletion behavior; interior-cell fixtures produce dialogs, not automatic row insertion. |
| Paste Special: legacy `Alt,E,S,V/T/F` versus `Ctrl+Alt+V,V/T/F,Enter` | Microsoft explicitly documents **both** `Ctrl+Alt+V` and legacy `Alt+E+S` to open Paste Special, plus `V` Values, `T` Formats, `F` Formulas [S]. | Legacy opening and option letters are verified; preserve sequential interpretation even though source typography uses pluses for the old menu path. Selecting an option does not itself establish a completed paste. `Enter` confirmation remains target-build/focus verification, as in prior report. `T` means **Formats**, not transpose. Use a simulated copied range. |
| Fill Right `Ctrl+R` | Microsoft formula-fill article explicitly documents `Ctrl+R` to fill formula right in a row [R]. | Promote. Seed a horizontal range with formula at left and blank periods to right; relative references visibly adjust. No arbitrary formula typing needed. |
| Go To Special: constants / blanks | Windows reference says F5 opens **Go To**, not Go To Special [S]. The attempted dedicated Microsoft page returned 404; no exact follow-up sequence verified in this bounded pass. | Do not represent F5 alone as selecting blanks/constants. Both need Special plus a criterion and confirmation. Keep out of scored complete-action slate until a fully bounded flow is verified. |

## Proposed 20 command-family finance-heavy slate

This is a content recommendation with explicit validation gates, **not a claim that all exact sequences below are verified**. A family may have several variants; variants do not inflate the 20 count. Use deterministic fresh sheet state per prompt. Families 12–17 are provisional replacements pending their exact Windows paths; if those gates fail, retain already verified alternatives from the original catalogue.

| # | Family / suggested input | Why it earns a slot; status |
|---|---|---|
| 1 | Number `Ctrl+Shift+1` | Finance model values; documented Windows [S]. |
| 2 | Percentage `Ctrl+Shift+5` | Margins and rates; documented Windows [S]. |
| 3 | Currency `Ctrl+Shift+4` | Cash values; documented Windows, distinct from Accounting [S]. |
| 4 | Bold `Ctrl+B` | Subtotals/headings; documented Windows [S]. |
| 5 | Outline border `Ctrl+Shift+7` | Summary boxes; documented Windows [S]. |
| 6 | Fill Down `Ctrl+D` | Copy existing model formulas; documented Windows [S]. |
| 7 | Fill Right `Ctrl+R` | Forecast periods; exact shortcut documented [R]. |
| 8 | Paste Special `Ctrl+Alt+V,V/T/F,Enter` | Values, formats, formulas variants; opening/options verified, confirmation needs runtime check [S]. |
| 9 | Jump data edge `Ctrl+Arrow` | Large-model navigation; documented Windows [S]. |
| 10 | Select to data edge `Ctrl+Shift+Arrow` | Block selection; documented Windows [S]. |
| 11 | Entire row/column selection `Shift+Space` / `Ctrl+Space` | One structural-selection family with labelled variants; documented Windows [S]. |
| 12 | AutoFit `Alt,H,O,I` | Immediate legibility payoff; route verified, exact sequence unresolved [A,F]. |
| 13 | Accounting `Alt,H,K` | Practitioner finance formatting; exact path and endpoint unverified. |
| 14 | Freeze panes `Alt,W,F,F` | Model headings stay visible; action documented, path unverified [Z]. |
| 15 | Toggle gridlines `Alt,W,V,G` | Familiar model presentation; action documented, path unverified [G]. |
| 16 | Group/ungroup `Alt+Shift+Right/Left` | Collapse financial detail; exact worksheet shortcuts/context need verification. |
| 17 | Trace precedents/dependents `Alt,M,P/D` | Visual formula audit without typing; actions documented, paths unverified [T]. |
| 18 | Toggle AutoFilter `Ctrl+Shift+L` | Immediate header-arrow payoff; Windows chord verified [F]. |
| 19 | Insert rows/columns `Ctrl+Shift+=` | With whole-row/column fixture, endpoint must be runtime-checked; general Insert dialog chord verified [S]. |
| 20 | Delete rows/columns `Ctrl+-` | Matching structural edit family; same context caveat, general Delete dialog chord verified [S]. |

This intentionally shifts the earlier slate toward practitioner model operations. Keep full formula typing, formula construction challenges, PivotTables, data model, refresh, and Save As outside first arcade scope. Copying existing formulas with Fill/Paste and showing trace relationships remain bounded shortcut actions. F4/AutoSum/F2 are useful reserves but not necessary in this proposed first slate. Browser capture and target-build checks remain release gates for every promoted shortcut, especially Alt paths and structural chords.

## Sources actually fetched

Fetched 2026-12-09, with observed canonical Microsoft destinations below. No secondary source was used as shortcut proof.

- [S] [Keyboard shortcuts in Excel](https://support.microsoft.com/en-us/accessibility/excel/keyboard-shortcuts-in-excel): Windows formatting, navigation, selection, function-key and Paste Special sections; also inspected platform boundaries to avoid importing Mac/Web evidence.
- [A] [Change the column width and row height](https://support.microsoft.com/en-us/excel/change-the-column-width-and-row-height): Home > Cells > Format > AutoFit Column Width.
- [F] [Use a screen reader to sort or filter a table in Excel](https://support.microsoft.com/en-us/accessibility/excel/use-a-screen-reader-to-sort-or-filter-a-table-in-excel): Windows shortcut table explicitly gives Ctrl+Shift+L; also contains the conflicting Alt+H,O,I label described above.
- [Z] [Freeze panes to lock rows and columns](https://support.microsoft.com/en-us/excel/get-started/freeze-panes-to-lock-rows-and-columns): selection-relative freezing and unfreezing.
- [G] [Show or hide gridlines on a worksheet](https://support.microsoft.com/en-us/excel/show-or-hide-gridlines-on-a-worksheet): Windows View > Show > Gridlines.
- [T] [Display the relationships between formulas and cells](https://support.microsoft.com/en-us/excel/display-the-relationships-between-formulas-and-cells): arrow tracing, successive levels, cross-workbook limitations.
- [R] [Fill a formula down into adjacent cells](https://support.microsoft.com/en-us/excel/fill-a-formula-down-into-adjacent-cells): explicitly includes Ctrl+R for formula fill right.
- [O] [Group or ungroup data in a PivotTable](https://support.microsoft.com/en-us/excel/get-started/group-or-ungroup-data-in-a-pivottable): observed redirect destination of attempted worksheet-outline documentation; **not evidence for worksheet outlining**.

Unavailable attempt: `https://support.microsoft.com/en-us/office/find-and-select-cells-that-meet-specific-conditions-2d686424-37df-4515-a063-8b8145088869` and guessed `/en-us/excel/find-and-select-cells-that-meet-specific-conditions` both returned 404. No claims are attributed to those unfetched pages.
