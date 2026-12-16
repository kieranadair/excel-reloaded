# EXCELRELOADED

A speed-driven arcade game for practising Windows Excel shortcuts, especially those used in finance.

## Language

**Command**:
An Excel action the player is prompted to perform, such as AutoFit Column Width.

**Shortcut**:
The keyboard input that performs a **Command**, either a simultaneous combination or an ordered sequence.

**Round**:
A timed solo score attack in which a player completes **Prompts** to earn points.

**Sheet simulation**:
The stylised spreadsheet that illustrates the current **Prompt** through scripted visual changes as the player enters keys.

**Prompt**:
The current challenge shown to the player, including the task and required input. A **Prompt** may ask for an Excel **Command** or construction of a formula.

**Chord**:
A combination of keys held together to perform an action; the order in which its constituent keys are pressed does not determine correctness.
_Avoid_: Sequence (when referring to a simultaneous combination)

**Ordered prompt**:
A **Prompt** whose required actions must be completed in a specific order, such as a ribbon path or formula construction. A step may itself require a **Chord**.
_Avoid_: Chord (when referring to the whole ordered challenge)


**Catalogue entry**:
An independently sampled challenge identity. Each gets equal bag weight
within its shortcut or formula group; its scenario variants do not add weight.
A family groups related entries.

**Scenario variant**:
An authored context, difficulty, fixture and visual outcome selected after
its catalogue entry. A fixture is illustrative starting sheet state.

**Prepared arguments**:
Formula arguments supplied by the game after the player types =FUNCTION.
They are displayed outside the typed-name box and are not input requirements.

**Assisted step**:
An action the game demonstrates automatically within a challenge, visually
distinguished from the keyboard input required of the player. It does not
imply that Excel would perform that action automatically.

**Clean completion / streak**:
A prompt finished without mistakes. Consecutive clean completions build the
streak; a recovered mistaken prompt earns points but is not clean.

**Themed run**:
A sequence of five distinct prompts of one basic theme taken from the remaining bag.
Clean completions fill its ring; a mistake or timeout collapses the ring and
ends the run without its bonus. A missed prompt remains recoverable;
a timed-out prompt advances normally.

**Success hold**:
The 1.1-second display of the completed sheet before the next prompt.
Round time continues; the next prompt's own deadline has not started.

**Active time**:
Elapsed gameplay time excluding initial countdown and results. Focus loss
does not stop it. Drives round/prompt deadlines, difficulty bands and
automatic background rotation.

**Milestone**:
An earned streak or achievement threshold with a major arcade callout.
Ordinary success feedback is not a milestone.

**Full effects**:
The always-enabled arcade presentation: visuals, music and sounds. There
are no in-game effects/audio toggles or saved reduction/mute preferences.

**Character**:
The player's cosmetic arcade persona, with a name, appearance and movement personality. Character choice never changes challenge difficulty, input requirements or scoring.

**Signature move**:
A character-specific celebration earned at a streak reward threshold. Its visual performance grants no additional gameplay advantage.

**Timed Out**:
A challenge whose execution window expired before completion. It is distinct from an incorrect keypress; there is no player-controlled skip.

**Five-clean progress**:
Battle clean completions toward the next **Five-clean reward**, always
requiring five. A miss or timeout clears incomplete progress.

**Round award**:
An individual earned flawless-run or streak bonus in the current round.
Its name, earned group target (for streaks) and points appear as an accomplishment; the bonus is already in
the final score. Repeated achievements remain separate earned occurrences.

**Results reveal**:
The unskippable end-of-round explosion and score count-up before statistics,
awards and Play Again become available. It cannot change the final score.
Focus loss suspends it; returning continues the remaining reveal.

**Submitted round**:
A completed round accepted for shared results. It represents a play-through,
not a unique player; one player may contribute multiple submitted rounds.

**Performance benchmark**:
A comparison with recent eligible submitted rounds under comparable rules.
Category performance measures clean completions per active minute in that
category; overall score retains the game's points system.

**Quintile**:
One of five equally sized portions of an ordered results population. Quintile
boundaries reflect observed results rather than an assumed bell curve.

**Five-clean reward**:
A battle reward earned for each consecutive group of five clean challenge completions.
After earning it, the next reward requires another five; the target does not
increase. A mistake or timeout clears progress toward the next reward.

**Solo streak reward**:
An accomplishment earned after an additional clean group:5, then10,15,20… .
Each reward increases the additive bonus by50,000, starting50,000. A miss or timeout
clears progress toward the current group but retains its target for the round.
This progress is separate from the longest uninterrupted streak.

**Battle**:
A health-based contest between two friends, ending in a
knockout. Its result is distinct from solo score rankings.

**Battle tally**:
A temporary connection-scoped count of completed battle wins. It starts0–0,
continues through voluntary rematches and has no winning target. Draws do not
increment it; leaving does not invent a result for an unplayed battle.

**Eligible round token** — Short-lived opaque server-issued permission to
submit one compatible completed solo round; not proof of human play.

**Naming capability** — Private expiring permission to mark one qualifying
score with initials/country. Its public result ID cannot edit the score.

**Submitted rounds** — The shared ranking population. Repeat rounds from
one player are allowed; entries are not unique people.


**Hall of Fame**:
The global ranking board showing the top 100 named solo scores. Entries
represent completed rounds, rather than unique players.
