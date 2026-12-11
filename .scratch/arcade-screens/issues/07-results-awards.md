# 07: Celebrate results and explain earned awards

**What to build:** Deliver explosion (~1 second), final score counting from zero (~2 seconds), then named run bonuses/milestone counts and completed/best streak/Misses/Timed Out statistics. Persist earned award records only within the round, through prompt changes, with no double-counting or fabricated rewards. Unskippable reveal, gentler Reduced FX, final-score freeze, fresh Enter Play Again -> character selection. Works with whichever characters are integrated; no dependency on completing the whole roster. Cheap event/clock award tests; user judges reveal pacing/readability.

**Blocked by:** 03: Play from the arcade title through the countdown.

**Status:** ready-for-agent

**Completion:** not started

**User acceptance:** pending; required appearance/move gates are never implied by ticket approval.

## Acceptance criteria

- [ ] At zero freeze the final score and recognition, show ~1 second of explosion and ~2 seconds of zero-to-final score count-up, then awards/stats and Play Again.
- [ ] No reveal skip or queued/held-key replay; fresh Enter after reveal returns to character selection, never directly to countdown.
- [ ] Show completed challenges, best streak, Misses and Timed Out, with no grade or skipped count.
- [ ] Retain named flawless linked-run bonuses and streak milestones across prompt transitions; group repeats with counts/bonus totals and present a concise empty state if needed.
- [ ] Award history is round-local and resets on a new round; no double-counting, fabricated streak bonuses or unfinished-run awards. Cover simultaneous run and streak achievements.
- [ ] Reduced FX preserves reveal timing with gentler motion; existing music fade remains. Works with the current roster without waiting for every new skin.
- [ ] Use cheap event/clock award tests and ask user to check reveal pacing, legibility, totals and replay.

## Working constraints

Follow the agreed specification and existing working rules. Self-explanatory code, no application Markdown; supporting evidence TXT/JSON. Cheap automated behavioural checks only. All browser/visual/audio checks belong to the user. Preserve full-screen gameplay, prototype and asset provenance. Record automated evidence, actual feedback and pending checks separately.
