# Finance curriculum expansion

Type: feature specification
Status: ready-for-agent
Completion: implemented and published version34; user play-through pending
User acceptance: specification and ticket breakdown approved 2026-12-11; release feedback pending
Blockers: none

## Problem Statement

Finance users need a broader set of useful Excel challenges. The current
six formulas and shortcut catalogue miss common modelling, auditing and
data-summary actions. Simply copying cheat sheets would introduce overlap,
legacy or add-in-specific commands and could crowd out shortcut practice.
Repeated insertion currently teaches extending a selection, whereas the
requested exercise is selecting one row or column and inserting twice.

## Solution

Add nine useful formulas and a focused set of native Windows Excel actions,
using the existing fast, visible-input arcade format. Illustrate meaningful
sheet changes, including whole-record sorting and an assisted PivotTable.
Preserve approximately four shortcuts per formula during ordinary play,
while allowing coherent five-challenge themed rings to temporarily differ.
The sheet remains an authored illustration rather than an Excel engine.

## User Stories

1. As a finance user, I want useful omissions filled, so that variety reflects real work rather than cheat-sheet length.
2. As a player, I want existing challenges retained, so that expanding the catalogue does not remove familiar practice.
3. As a modeller, I want IF, so that I can practise choosing between outcomes.
4. As a modeller, I want IFERROR, so that I can practise handling failed calculations or lookups.
5. As an analyst, I want SUMIFS, so that I can practise totals constrained by multiple criteria.
6. As an analyst, I want COUNTIFS, so that I can practise counting records matching multiple criteria.
7. As an analyst, I want SUMPRODUCT, so that I can practise aggregating paired quantities and prices or weights and values.
8. As an analyst, I want AGGREGATE, so that I can practise a total that tolerates error values.
9. As a finance user, I want XNPV, so that I can recognise valuation with dated cash flows.
10. As a finance user, I want XIRR, so that I can recognise returns with dated cash flows.
11. As a modeller, I want EOMONTH, so that I can practise monthly reporting dates.
12. As a player, I want formula names in one progressively highlighted box, so that my eyes stay in one place.
13. As a player, I want prepared arguments outside that box and Enter confirmation, so that longer functions remain ergonomic.
14. As a learner, I want concise use cases and understandable figures, so that I can see what each formula accomplishes.
15. As an analyst, I want ascending and descending sorts, so that I can practise ordering records without separating related cells.
16. As an analyst, I want a visible PivotTable creation dialog, so that I recognise the source and destination being confirmed.
17. As a player, I want automatic PivotTable field arrangement, so that summary creation stays short and playable.
18. As a learner, I want automatic steps distinguished from required keys, so that I do not mistake game assistance for native Excel behaviour.
19. As a modeller, I want formula-edit and formula-view actions, so that I can practise inspecting calculations.
20. As an auditor, I want visible-cell, constant and formula selections, so that I can identify meaningful subsets of a model.
21. As an auditor, I want to remove tracing arrows, so that I can clear an inspection overlay.
22. As a modeller, I want worksheet insertion and renaming, so that I can practise organising a workbook.
23. As a modeller, I want decimal-place changes, so that I can practise adjusting displayed precision.
24. As a player, I want to insert two rows or columns by selecting once and pressing the insertion chord twice, so that I learn repeated insertion.
25. As a player, I want the first insertion visible before the second, so that each input has a clear consequence.
26. As a player, I want holding a key distinguished from pressing it again, so that autorepeat does not complete repeated insertions.
27. As a shortcut learner, I want the ordinary shortcut/formula balance preserved, so that more formulas do not dominate a round.
28. As a player, I want randomised entries without immediate repeats, so that practice stays varied.
29. As a player, I want coherent five-challenge rings, so that the challenge theme and bonus remain meaningful.
30. As a player, I want current scoring, pause, input recovery and celebrations retained, so that curriculum growth preserves the game's feel.
31. As a Windows user, I want native, checked teaching paths, so that I do not learn add-in commands presented as standard Excel.

## Implementation Decisions

### Approved curriculum

Keep the existing AVERAGE, MIN, MAX, SUMIF, COUNTIF and XLOOKUP entries.
Add IF, IFERROR, SUMIFS, COUNTIFS, SUMPRODUCT, AGGREGATE, XNPV, XIRR and
EOMONTH: fifteen typed functions in total. AutoSum continues to cover SUM.
Each added function is independently sampled within the formula group.

Use short finance fixtures: conditional model outputs for IF; a legitimate
fallback for IFERROR; at least two criteria for SUMIFS/COUNTIFS; units times
prices for SUMPRODUCT; valid values plus an error for AGGREGATE; cash flows
with explicit dates for XNPV/XIRR; a reporting date offset for EOMONTH.
AGGREGATE must show and explain the chosen function and options, not leave
numeric selectors unexplained. Dates and percentages must be readable.
All formulas, references, displayed results and source data must agree.
Prepared arguments are illustrative assistance, not native autocomplete.

Add the following eleven shortcut catalogue entries. Where two directions
share an entry, use equally eligible scenario variants so both appear:

| Entry | Scenarios and visible outcome |
| --- | --- |
| Sort records | Ascending and descending; entire records reorder together, headers stay fixed |
| Create PivotTable | Source/destination dialog, then automatic field placement and an accurate summary |
| Edit formula | Existing formula visibly enters edit mode; the taught sequence includes a meaningful confirmation |
| Show formulas | Formulas replace displayed results in a suitable fixture |
| Select visible cells | Only visible cells become selected in a fixture with hidden/filtered records |
| Select constants | Constants selected and formula cells excluded |
| Select formulas | Formula cells selected and constants excluded |
| Remove tracing arrows | Visible trace overlay disappears; data remains unchanged |
| Rename worksheet | A short prepared target name is entered/confirmed and appears on its tab |
| Insert worksheet | A new tab becomes visible and active |
| Change decimal places | Increase/decrease displayed precision; underlying value unchanged |

This entry grouping is a specification default that avoids adding sampling
weight solely for opposite directions. With the existing 29 shortcuts it
produces forty shortcut entries and fifteen formula entries, fifty-five total.
New scenarios should be available without waiting for a higher difficulty
when direction is simply variety, rather than harder execution.

Correct the existing multiple-insertion entry rather than add a duplicate.
Rows: select one entire row with Shift+Space, then Ctrl+Shift+Equal twice.
Columns: select one entire column with Ctrl+Space, then Ctrl+Shift+Equal twice.
Keep rows and columns as variants of this entry. No arrow-based selection
extension is required. Show one insertion after the first chord and two after
the second. Selection stays on one row/column; existing content shifts.
Release and re-press Equal between insertions; modifiers may remain held.
Autorepeat cannot count as the second press. Keep the single-insertion dialog
path and select-then-delete paths unchanged.

### Native paths and evidence

Use current English Windows desktop Excel paths. Author each new shortcut with its preferred native path, starting context,
required keys, automatic steps and illustrated result. Reuse existing
research and keyboard evidence broadly; consult primary references only
where a genuinely new path needs clarification.
Do not treat every screenshot mapping as authoritative. Separate native Excel
from Macabacus add-in mappings and legacy/context-specific alternatives.

Exact new ribbon/dialog paths remain verification work, not facts established
by this specification. Record confirmed paths and evidence with the curriculum.
Do not silently omit an approved action or substitute an invented shortcut.
Assume the established keyboard/sheet infrastructure works. Do not require
upfront native or browser re-verification for this content update. Escalate
only a concrete unresolved ambiguity or failure; scope changes return for review.

### Input and assistance

Reuse the existing chord, ordered-prompt and prepared-formula conventions.
Names remain one box with letter progress. Arguments stay outside at matching
size, activate when the function name is complete and require no typing.
Enter confirms. Keep the yellow editorial headline, concise action/use case,
formula above the sheet and Complete! feedback.

For PivotTables, begin with an authored source table and an appropriate
selected cell/range. Player input opens creation and confirms the source and
destination. Display those selections in the dialog. There is no manual range
address typing or long field-checkbox sequence. After confirmation, show a
clearly automatic arrangement, such as Region in Rows and Revenue in Values,
then the correct grouped summary. The automatic step must be visually distinct
from required keys and must not imply Excel normally chooses these fields.

Only required input advances recognition. Assisted animation earns no extra
completion, streak increment, multiplier progress, points or ring progress.
The final required input completes the challenge once. Use the existing success
hold for the summary reveal; do not add a blocking configuration phase or
change the round clock. If this is unreadable in user review, adjust the
presentation before widening the timing contract.

Extend the authored sheet/frame presentation only as needed for intermediate
row/column insertions, record reordering, formula/value modes, disjoint cell
selection, worksheet labels and PivotTable dialog/fields/summary. Reuse the
prompt and sheet rendering boundaries; do not build independent simulations
for each command or a general spreadsheet engine. Required versus assisted
steps must be authored explicitly enough to support later curriculum additions.

### Sampling and rings

For ordinary prompts, use a randomised category schedule targeting four
shortcut draws per formula draw over time, with fair shuffled entry selection
within each category. A shuffled four-shortcut/one-formula category cycle is
the proposed deterministic implementation of this approximate target; it is
not a visible fixed sequence. Include the initial prompt in ordinary sampling.
Select scenario variants after their entry, without extra sampling weight.
Do not repeat an entry immediately where another eligible entry exists.

Maintain entry fairness within each category. Ring draws consume the same
category's available entries rather than create a separate duplicated ring
catalogue. Refill an exhausted category independently. Exact full-catalogue
equal weight is superseded by category balance; do not retain tests that
require equal frequency between a shortcut and a formula entry.

Preserve five distinct same-theme challenges per ring, the five-ordinary-prompt
minimum gap and 25% eligible chance. New formula entries belong to the formula
theme. Assign new shortcuts to coherent existing themes where appropriate;
do not create unrelated filler solely to make a ring eligible. AutoSum remains
a shortcut input even though its ring theme is formulas.

Ring scheduling takes precedence while a ring is active; ring draws do not
advance ordinary category quota. Resume the ordinary schedule afterward without
forced compensating prompts. The ratio is not an exact guarantee for an entire
round containing rings. Do not refill merely to force a ring or repeat entries
within a ring. Cancellation ends linked progression immediately; future draws
return to ordinary selection rather than continue an abandoned run.

### Existing contracts and portability

Keep 90-second rounds, no Skip, always-visible input, simultaneous chords,
release-to-unlight, ordered input recovery, fresh presses and pause/focus rules.
Keep quick 10,000/5-second, ordered 25,000/10-second and formula 60,000/15-second
starting settings unless a verified path cannot reasonably fit and a change
is explicitly reviewed. Multi-step new workflows use ordered input; changing
direction does not itself justify a different score. Preserve success hold,
zero-time cutoff, multipliers, unmultiplied ring bonus and results accounting.

Preserve EXCELRELOADED branding, current fullscreen layout, eight characters,
FX, automatic scenes, music lifecycle and existing preferences. Supply authored
headlines and compatible theme/announcer metadata for new entries without
adding routine full-screen popups. No new persisted data, service, backend or
runtime dependency is needed. The static website must remain portable and
support the existing deployment bases.

## Testing Decisions

Verification split: confirmed by user. Assume established input and sheet
functionality. This is chiefly a saved-pattern/catalogue update and extension
of the combos it enables. Agent checks are cheap and focused; user gives a
light post-implementation play-through, not a steep manual verification pass.
No prerequisite native keyboard exercise or browser matrix is required.

Prefer the existing public round event-and-clock reducer seam. Tests should
assert player-observable input progress, completion, points, selected scenario,
illustrative sheet state and sampling outcomes. Do not test helper call order,
mirror implementation, snapshot the whole presentation or add browser suites.

Cheap automated coverage:

- Complete all added entries and directional scenarios through public input;
  formula arguments require no input and premature Enter does not finish.
- Hold insertion modifiers, release/re-press Equal, ignore autorepeat; show one
  then two insertions for both axes. Preserve single-insert and delete flows.
- Verify PivotTable required input/automatic boundary and exactly one award;
  sample summaries, sorted record identity and authored formula results agree.
- Verify ordinary category ratio over complete cycles, random ordering,
  per-category bag coverage/refill, variants without extra weight, initial draw
  and no immediate repeats. Use controlled randomness, not flaky distributions.
- Verify rings remain five distinct coherent entries, consume shared bags,
  pause ordinary quota and cancel on miss/timeout; preserve scoring and no
  unfinished award at zero. Existing run/catalogue/formula/insertion tests
  provide prior art rather than introducing another game harness.
- Run focused unit checks, typecheck, repository checks and relevant root/prefix
  static build audits. Record automated results separately from user feedback.

User acceptance: one light play-through after implementation, with open-ended
feedback on the added content and new combinations. Provide a concise summary
of what changed rather than an exhaustive manual checklist. Reuse prior
keyboard evidence and trust existing sheet/input behaviour. A temporary
keyboard probe is reserved for an observed concrete issue, not routine release
work. No agent browser inspection, screenshots or automation are authorised.

## Out of Scope

Exhaustive cheat-sheet coverage; Macabacus/add-in shortcuts; Mac support;
Goal Seek; new text functions; additional lookup methods including INDEX/MATCH;
NPV/IRR or other unapproved formula additions; macros/VBA, legacy array entry,
charting and other unapproved long workflows; manual formula arguments;
manual PivotTable field configuration; a real Excel engine; new game modes,
scoring redesign, saved progress, multiplayer, accounts or backend work;
half-screen/mobile optimisation and agent browser QA.

## Further Notes

User confirmed Q6–Q8 with “Yes to all”. Earlier answers preserve the current
formula conventions, allow sorting and assisted PivotTables, exclude Goal
Seek and approve approximately4:1 ordinary sampling. User's direct insertion
correction supersedes the old extend-selection teaching path when shipped.

The cheat sheets are discovery suggestions, not an approved definitive list.
The nine-formula shortlist and targeted shortcut scope were approved separately.
The sampling/assistance ADR records the accepted trade-off but is not yet
implemented. Existing product documentation continues to describe the shipped
catalogue until implementation. Implementation subsequently completed through tickets01–08 and published
as version34.193automated tests and both reviews passed. The verification assignment is settled. User approved all tickets and authorised implementation with sub-agents.
