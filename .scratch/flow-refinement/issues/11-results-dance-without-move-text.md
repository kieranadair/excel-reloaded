# 11: Remove move text from the results celebration

**What to build:** Keep the end-of-round character dance/move, with no accompanying move-name text such as “cell shock”.

**Blocked by:** None. Follow-up to implemented04.

Status: ready-for-agent
Type: bug
Completion: Not started
User acceptance: Requested directly in results feedback

## Acceptance criteria

- [ ] The results avatar still performs its existing one-off celebration and then idles; scrolling or Hall of Fame return never restarts it.
- [ ] No move-name/catchphrase text appears beside or underneath the results avatar during the dance. Investigate both normal captions and text embedded in the signature/effect artwork; hiding the existing caption alone has not resolved the reported case.
- [ ] Retain the character geometry, movement and nonverbal effects. Scope this suppression to end-of-round results so other intended character dialogue is preserved.

## Verification

Existing character/playback and results event checks only if timing changes; TypeScript/asset/build checks as appropriate. Owner checks the previously affected character/move. No agent browser checks or visual snapshot tests.

## Source

Owner: “When it enters the character is doing a move (as desired) but text like ‘cell shock’ is showing up next to them.”
