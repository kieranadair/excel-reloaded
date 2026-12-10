# Windows Excel shortcuts for finance-focused arcade play

Research date: 2026-12-09. Scope: Windows desktop Excel, English UI, US keyboard layout; a browser-based simulation rather than Excel automation. This is a provisional catalogue and editorial recommendation, not evidence of popularity or a final launch commitment.

## Evidence and interpretation

Microsoft's reference explicitly says `+` means simultaneous keys and commas mean keys pressed in order, and warns that non-US layouts can differ. It documents Windows, Mac, web and Power Pivot separately: the catalogue below uses **Windows worksheet** sections only. Do not lift a matching-looking shortcut from another section. [S]

**Documented facts:** the commands and effects cited per row. **Editorial inference:** finance relevance, arcade suitability, order, fixtures, and launch recommendations. No usage survey or comparative productivity study was found or conducted; “useful for finance” here means a judgment about tasks such as financial formatting, copying formulas, moving across models and examining references. The fixture column is a proposed deterministic teaching setup, not a claim that Excel requires that exact sample.

Scores are F = finance usefulness (1–5), G = visible, short, teachable gameplay payoff (1–5), and total = **2F + G** (out of 15). Ties are editorially ordered for curriculum balance. G does **not** assert browser capture feasibility. A lower G often reflects a dialog, subtle result or substantial context requirement. Category codes: Fmt formatting, Nav navigation, Sel selection, Rib ribbon sequence, Model formula/data work, Struct sheet structure. ★ marks the proposed launch 20.

## Ranked candidate catalogue (40 commands)

Keys are canonical US physical-key spellings where helpful: `Ctrl+Shift+1` is Microsoft's `Ctrl+Shift+!`; `4` produces `$`, `5` `%`, `7` `&`, `8` `*`, and minus produces `_` while Shift is held. These are three-key chords, not a fourth symbol key. A slash between alternatives means choose one for the prompt, not press both. All worksheet commands assume grid focus unless the fixture explicitly enters edit mode.

| Rank / ID | Command; category | Exact chord or sequence | Documented effect and proposed fresh fixture | F/G = total | Decision / evidence |
|---|---|---|---|---|---|
| 1 / C01 ★ | Number format; Fmt | `Ctrl+Shift+1` (`!`) | Number with two decimals, thousands separator and minus for negatives. Select unformatted positive and negative revenue figures. | 5/5 = 15 | Launch; [FMT] |
| 2 / C02 ★ | Percentage format; Fmt | `Ctrl+Shift+5` (`%`) | Percentage with no decimals. Select a decimal margin such as `0.27`. | 5/5 = 15 | Launch; [FMT] |
| 3 / C03 ★ | Currency format; Fmt | `Ctrl+Shift+4` (`$`) | Currency with two decimals and negative numbers in parentheses. Select numeric cash flows; distinguish Currency from Accounting. | 5/5 = 15 | Launch; [FMT] |
| 4 / C04 ★ | Fill down; Model | `Ctrl+D` | Copies contents **and format** of topmost cell of selected range into cells below. Preselect vertical range with a populated/formula top cell. | 5/5 = 15 | Launch; [FMT] |
| 5 / C05 ★ | Select to data edge; Sel | `Ctrl+Shift+Down` / `Ctrl+Shift+Right` | Extends to last nonblank cell in same column/row, or next nonblank when the next cell is blank. Start at one corner of a clearly bounded contiguous forecast block. | 5/5 = 15 | Launch; [SEL] |
| 6 / C06 ★ | Jump to data edge; Nav | `Ctrl+Down` / `Ctrl+Right` | Moves to edge of current data region. Start inside a contiguous data block; use a simple edge and no interior blanks. | 5/5 = 15 | Launch; [NAV] |
| 7 / C07 ★ | Paste values; Model | `Ctrl+Alt+V`, `V`, `Enter` | Opens Paste Special, chooses Values, then confirms. Preload an **internal** copied formula range and destination; show formulas becoming fixed results. `Enter` is confirmation, not part of the initial chord. | 5/4 = 14 | Launch if clipboard-free simulation captures chord; [PASTE], [P] |
| 8 / C08 ★ | Toggle reference type; Model | `F4` | Cycles absolute/relative reference combinations **when a reference/range is selected in a formula**. Start editing `=B2*C2` with `B2` selected; illustrate `$` changes. | 5/4 = 14 | Launch if captured; [DATA] |
| 9 / C09 ★ | AutoSum; Model | `Alt+=` | Inserts SUM formula. Empty cell directly below a contiguous numeric column; initially show proposed SUM range. In real Excel `Enter` confirms and displays result. | 5/4 = 14 | Launch; score insertion as completion or explicitly include `Enter` in prompt; [DATA], [A] |
| 10 / C10 ★ | Next/previous sheet; Nav | `Ctrl+PageDown` / `Ctrl+PageUp` | Moves to next/previous worksheet. Workbook has two visibly different financial sheets; start away from boundary. | 5/4 = 14 | Launch only if browser capture passes; [NAV] |
| 11 / C11 ★ | Edit active cell; Model | `F2` | Edits active cell, cursor at content end; if direct editing disabled uses formula bar. A formula cell becomes visibly editable. | 5/4 = 14 | Launch if captured; [FMT], [DATA] |
| 12 / C12 | Format Cells; Fmt | `Ctrl+1` | Opens Format Cells dialog. Select numeric cells; opening dialog is the task's endpoint, not applying an unspecified format. | 5/3 = 13 | Reserve: dialog and browser-conflict review; [FMT] |
| 13 / C13 | Show formulas; Model | `Ctrl+grave accent` (backtick) | Switches between cell values and formulas. Seed visible formula cells and start with values displayed. | 5/3 = 13 | Reserve for layout/capture review; [FMT] |
| 14 / C14 ★ | Bold; Fmt | `Ctrl+B` | Applies/removes bold. Select an unbold subtotal label. | 4/5 = 13 | Launch; [FMT] |
| 15 / C15 ★ | Select row; Sel | `Shift+Space` | Selects entire worksheet row. Active cell in a budget row, no edit mode. | 4/5 = 13 | Launch; [SEL] |
| 16 / C16 ★ | Select column; Sel | `Ctrl+Space` | Selects entire worksheet column. Active cell in a forecast period column, no edit mode. | 4/5 = 13 | Launch; [SEL] |
| 17 / C17 ★ | General number format; Fmt | `Ctrl+Shift+grave accent` (`~`) | Applies General. Select cells with an existing number format and visibly different resulting display. | 4/4 = 12 | Launch; [FMT] |
| 18 / C18 ★ | Worksheet beginning; Nav | `Ctrl+Home` | Moves to beginning of worksheet. Start at an offscreen/lower cell, with no frozen-pane complexity in the fixture. | 4/4 = 12 | Launch; [NAV] |
| 19 / C19 ★ | Outline border; Fmt | `Ctrl+Shift+7` (`&`) | Applies an outline border to selected cells. Preselect a compact summary range with no border. | 4/4 = 12 | Launch; [FMT] |
| 20 / C20 | Fill current entry across selection; Model | `Ctrl+Enter` | Fills selected range with current entry. Preselected editable range and a pending assumption entry. | 4/4 = 12 | Reserve: adds edit-mode curriculum; [SEL] |
| 21 / C21 | Select current region; Sel | `Ctrl+Shift+8` (`*`) | Selects current region around active cell. Use contiguous actuals block surrounded by blank cells. | 4/4 = 12 | Reserve; [SEL] |
| 22 / C22 ★ | Extend selection one cell; Sel | `Shift+Right` / `Shift+Down` | Extends selection one cell. Seed a selection and visible adjacent target cell. | 4/4 = 12 | Launch: basic selection practice; [SEL] |
| 23 / C23 | Paste Special dialog; Model | `Ctrl+Alt+V` | Opens Paste Special. Internal copied range and selected destination. Opening the dialog is completion; no paste yet. | 5/2 = 12 | Reserve; overlaps C07; [FMT], [PASTE], [P] |
| 24 / C24 | Copy formula from above; Model | `Ctrl+apostrophe` (`'`) | Copies formula from cell above into active cell or formula bar. Cell above contains a formula; destination below starts empty. | 4/3 = 11 | Reserve; do not equate with Fill Down; [FMT] |
| 25 / C25 | Create Table; Model | `Ctrl+T` (alternative `Ctrl+L`) | Opens Create Table dialog. Select rectangular headers-and-data range. Opening dialog is completion. | 4/3 = 11 | Reserve: confirmation/header choice needed for completed table; [FMT] |
| 26 / C26 | Last used cell; Nav | `Ctrl+End` | Goes to lowest used row of rightmost used column. Seed a known used extent; do not describe it as last nonblank data value. | 4/3 = 11 | Reserve; [NAV] |
| 27 / C27 | Select through last used cell; Sel | `Ctrl+Shift+End` | Extends to last used worksheet cell, lower-right. Start in upper part of known extent. | 4/3 = 11 | Reserve; [NAV] |
| 28 / C28 | Select to worksheet beginning; Sel | `Ctrl+Shift+Home` | Extends selection to beginning of worksheet. Start at lower/right cell. | 4/3 = 11 | Reserve; [SEL] |
| 29 / C29 ★ | Center alignment; Rib | `Alt+H`, `A`, `C` | Centers cell contents. Select left-aligned period headers; show Home > Alignment progression. | 3/5 = 11 | Launch: short complete ribbon example; [FREQ] |
| 30 / C30 ★ | Delete column; Rib | `Alt+H`, `D`, `C` | Deletes column. Select redundant scenario column; show entire column disappearing and others shifting. | 3/5 = 11 | Launch: longer complete ribbon example; [FREQ] |
| 31 / C31 | Undo; Struct | `Ctrl+Z` | Undoes last action. Seed one known reversible change. | 4/3 = 11 | Reserve: routine value, weaker finance identity; [SEL] |
| 32 / C32 | Insert cells; Struct | `Ctrl+Shift+=` (produces `+`) | Opens Insert dialog to insert blank cells. Preselect interior cells; do not promise row insertion without row-selection context. | 4/3 = 11 | Reserve: dialog; [FMT] |
| 33 / C33 | Delete cells; Struct | `Ctrl+-` | Opens Delete dialog for selected cells. Preselect interior cells; do not silently choose shift direction. | 4/3 = 11 | Reserve: dialog; [FMT] |
| 34 / C34 | Recalculate; Model | `F9` | Calculates all worksheets in all open workbooks. Use a simulated stale calculation state; effect can otherwise be invisible. | 5/1 = 11 | Reserve: context-sensitive and weak visual payoff; [DATA] |
| 35 / C35 | Hide rows; Struct | `Ctrl+9` | Hides selected rows. Select a clearly highlighted detail row; leave summary visible. | 3/4 = 10 | Reserve; [FREQ] |
| 36 / C36 | Hide columns; Struct | `Ctrl+0` | Hides selected columns. Select detail period column; remaining columns visibly move together. | 3/4 = 10 | Reserve and capture review; [FREQ] |
| 37 / C37 | Fill color menu; Rib | `Alt+H`, `H` | Opens fill-color choice. Select an input cell; visible palette is the endpoint. It does **not** itself apply a particular color. | 3/3 = 9 | Reserve until bounded color-choice task designed; [FREQ] |
| 38 / C38 | Borders menu; Rib | `Alt+H`, `B` | Opens border choices (“Add borders” in reference). Do not count a particular border as applied before an option is chosen. | 3/3 = 9 | Reserve; use C19 for immediate border result; [FREQ] |
| 39 / C39 | Remove outline border; Fmt | `Ctrl+Shift+-` (`_`) | Removes outline border from selected cells. Seed visible outline border. | 2/4 = 8 | Reserve; [FMT] |
| 40 / C40 | Current date; Model | `Ctrl+;` | Enters current date. Active empty reporting-date cell; simulation needs an explicit session date. | 3/2 = 8 | Reserve: date-dependent fixture; [FMT] |

## Provisional launch set and presentation

The 20 starred entries are **C01, C02, C03, C04, C05, C06, C07, C08, C09, C10, C11, C14, C15, C16, C17, C18, C19, C22, C29 and C30**. The recommendation is deliberately curated rather than the first 20 ranks: it includes two complete ribbon sequences and basic selection practice while postponing dialog endpoints. C22 supplies an approachable selection command before C05.

Each listed alternative is a variant of the same command family, not an extra command in the count. A first content pass can implement one direction each for C05/C06/C22 and one destination for C10, then add reverse-direction fixtures. This keeps the catalogue count honest while preserving a path to variety.

Show the command, exact required chord/sequence and live key highlights. Stage fresh deterministic sheet state for each command; no prior prompt should create the next prompt's clipboard, selection or edit context. In particular C07 must use a simulated internal copy buffer, C08 starts inside formula editing, and C09 must visibly distinguish formula insertion from confirmation. For the first version, finish C09 on insertion and show the expected SUM formula, or consistently require the displayed `Alt+=, Enter` sequence if the scoring design demands a calculated total.

Finance-flavoured fixtures: quarterly revenue/expense table; margins represented as decimals; a cash-flow subtotal; an assumptions block; actuals/forecast sheets; dollar-locked formula references; a redundant scenario column. These are editorial teaching examples, not financial advice or a claim about the most common finance workflow.

## Version, layout, context and feasibility caveats

- Microsoft's current reference lists Excel for Microsoft 365 and multiple perpetual versions including Excel 2024/2021/2019/2016; it is a combined reference, not a per-build compatibility matrix. This research inspected the current public documentation, not installed Excel builds. Pin and test the supported desktop reference version before making compatibility promises. [S]
- US keyboard layout and English ribbon letters are the documented baseline. Display symbol-aware labels for punctuation; do not claim locale-neutral Access keys or treat different layouts as failed skill. Currency/date display should be tested against the chosen Excel locale. [S], [FMT]
- Ribbon KeyTips are exposed with Alt and proceed through letters; contextual tabs can vary with selection. Microsoft says many older Alt-menu shortcuts still work when the **full** sequence is known, but that is not blanket support for every remembered legacy shortcut. Prefer the documented current ribbon paths above. [RIB]
- `F4` outside a selected formula reference repeats the last possible action; C08 must never start in normal grid mode. `F9` in formula editing is also a different context from whole-workbook recalculation. Function keys may require an Fn modifier on user hardware; specify the logical Excel key, and investigate hardware accommodations separately. Only the documented context is part of the candidate contract. [DATA], [FN]
- Selection/navigation changes with data boundaries, existing selections and editing state. `Ctrl+End` is used extent, not a finance-specific “last transaction.” `Ctrl+A` was intentionally omitted because Microsoft's Windows reference documents escalating region/summary/sheet selection depending on context. [NAV], [SEL]
- Microsoft describes Excel-for-web shortcuts separately and explicitly notes that browser shortcuts differ. This research **does not establish browser interception or suppression behavior** for a standalone game. C10, C12/C25 variants, F-keys and all Alt sequences need the separate browser feasibility investigation; do not replace a failed key with an invented Excel shortcut. [WEB]
- For an arcade release, menu-only endpoints can feel incomplete. C37/C38 are catalogued honestly as menus, not advertised as completed fill/border operations. C12/C23/C25/C32/C33 are likewise dialog endpoints until a complete, bounded follow-up sequence is researched and designed.

## Exclusions and follow-up research

**Exclude from first launch:** save/open/print/close/quit and OS-level commands (weak simulated-sheet payoff and potential browser/desktop interactions); macros, VBA, add-in shortcuts, Power Pivot and Copilot (outside bounded worksheet training); mouse-dependent operations; arbitrary data entry and full formula typing (expand scope beyond shortcut recall); scientific/time formatting (less relevant than finance formats under this editorial rubric). Many remain useful Excel commands; exclusion is a product choice.

**High-value follow-up candidates, not verified exact launch sequences in this note:** filtering, visible-cells-only selection, Go To Special, trace precedents/dependents, freeze panes, column AutoFit, grouping, paste transpose, decimal increase/decrease, Fill Right, and number-format dialogs for custom finance formats. Microsoft documents filtering behavior in [FL], but this note has not validated a Windows worksheet keyboard sequence for it. Do not lift the Mac/Web/Power Pivot shortcut just because it appears on the same reference page. These can replace weaker catalogue entries once their exact Windows sequence, necessary state and browser behavior are checked.

**Validation gates before final selection:** keyboard capture in supported Windows browsers and focused/fullscreen modes; supported keyboard layouts; normal versus editing state; release-before-next-stage behavior for sequences; formula reference highlighting; deterministic fixtures; target Excel version verification; user review of finance usefulness. Scores should be revised after finance-player observation, not relabelled as measured popularity.

## Primary sources and evidence ledger

All links were fetched from Microsoft successfully on 2026-12-09. Several historical support URLs redirect to new /excel/ routes; links below use stable entry URLs or observed canonical destinations. The fetched reference contains distinct platform sections; all catalogue citations with `win` anchors refer to the Windows section.

- [S] [Microsoft — Keyboard shortcuts in Excel](https://support.microsoft.com/en-us/office/keyboard-shortcuts-in-excel-1798d9d5-842a-42b8-9c99-9b7213f0040f). Evidence: “shortcuts ... refer to the US keyboard layout”; plus means simultaneous, comma means in order; platform-specific sections and applies-to list.
- [FREQ] [Frequently used shortcuts, Windows](https://support.microsoft.com/en-us/office/keyboard-shortcuts-in-excel-1798d9d5-842a-42b8-9c99-9b7213f0040f#bkmk_freqwin). Evidence: `Alt+H, H` fill-color choice, `Alt+H, A, C` center alignment, `Alt+H, B` borders, `Alt+H, D, C` column deletion, `Ctrl+9`/`Ctrl+0` hiding rows/columns.
- [RIB] [Ribbon keyboard shortcuts, Windows](https://support.microsoft.com/en-us/office/keyboard-shortcuts-in-excel-1798d9d5-842a-42b8-9c99-9b7213f0040f#bkmk_ribbonwin). Evidence: Alt displays KeyTips; full legacy menu sequences and contextual tabs caveats.
- [NAV] [Navigating in cells, Windows](https://support.microsoft.com/en-us/office/keyboard-shortcuts-in-excel-1798d9d5-842a-42b8-9c99-9b7213f0040f#bkmk_navigatecellswin). Evidence: data-edge navigation; used-cell boundary; worksheet start and sheet switching.
- [FMT] [Formatting cells, Windows](https://support.microsoft.com/en-us/office/keyboard-shortcuts-in-excel-1798d9d5-842a-42b8-9c99-9b7213f0040f#bkmk_formatwin). Evidence: number-format definitions; formatting commands, Fill Down, current date, formula display/copy, dialogs.
- [PASTE] [Paste Special shortcut table, Windows](https://support.microsoft.com/en-us/office/keyboard-shortcuts-in-excel-1798d9d5-842a-42b8-9c99-9b7213f0040f#bkmk_pastewin). Evidence: `Ctrl+Alt+V` opens dialog, `V` selects values, `F` formulas, `T` formats, among other choices.
- [SEL] [Selections and actions, Windows](https://support.microsoft.com/en-us/office/keyboard-shortcuts-in-excel-1798d9d5-842a-42b8-9c99-9b7213f0040f#bkmk_selectwin). Evidence: directional extension, rows/columns, current region, Ctrl+Enter, undo; escalating Ctrl+A behavior.
- [DATA] [Data, functions and formula bar, Windows](https://support.microsoft.com/en-us/office/keyboard-shortcuts-in-excel-1798d9d5-842a-42b8-9c99-9b7213f0040f#bkmk_datawin). Evidence: selected-reference F4, SUM insertion Alt+=, workbook calculation F9.
- [FN] [Function keys, Windows](https://support.microsoft.com/en-us/office/keyboard-shortcuts-in-excel-1798d9d5-842a-42b8-9c99-9b7213f0040f#bkmk_fnwin). Evidence: F4's repeat-action versus reference-cycle behavior; F9 context distinctions.
- [WEB] [Excel-for-web shortcut introduction](https://support.microsoft.com/en-us/office/keyboard-shortcuts-in-excel-1798d9d5-842a-42b8-9c99-9b7213f0040f). Select the page's Web tab; it states that web-browser shortcuts differ from desktop. This supports a need to investigate, not a claim about any game's event capture.
- [A] [Microsoft — Use AutoSum to sum numbers in Excel](https://support.microsoft.com/en-us/excel/use-autosum-to-sum-numbers-in-excel). Evidence: select empty cell immediately below column or right of row; AutoSum inserts a SUM formula and highlights the range; Enter displays result. Example also demonstrates relative references adjusting when copied.
- [P] [Microsoft — Paste options](https://support.microsoft.com/en-us/excel/paste-options). Evidence: ordinary paste includes source content and formatting; Values are formula results; Ctrl+Alt+V opens Paste Special; choose attribute and confirm OK. `Enter` confirmation in C07 is the standard default-dialog completion step proposed here; actual focus/default-button behavior remains a target-build verification item.
- [FL] [Microsoft — Filter data in a range or table in Excel](https://support.microsoft.com/en-us/excel/get-started/filter-data-in-a-range-or-table-in-excel). Evidence: filtering documentation retrieved as supporting context; not used to establish an exact Windows launch shortcut.

## Limitations

This is documentation research with editorial scoring, not hands-on testing in Windows Excel, browser input testing, keyboard-layout testing, or finance-user research. It establishes a bounded catalogue and precise task-context requirements, with confidence highest in rows directly printed in Microsoft's Windows shortcut tables. Paste Values confirmation and any complete multi-step UI flow need target-build checks. Final selection awaits the separate feasibility work and user review.
