# 11: Remove move text from the results celebration

**What to build:** Keep the end-of-round character dance/move, with no accompanying move-name text such as “cell shock”.

**Blocked by:** None. Follow-up to implemented04.

Status: ready-for-human
Type: bug
Completion: Implemented, independently reviewed and published
User acceptance: Requested directly in results feedback

## Acceptance criteria

- [x] The results avatar still performs its existing one-off celebration and then idles; scrolling or Hall of Fame return never restarts it.
- [x] No move-name/catchphrase text appears beside or underneath the results avatar during the dance. Investigate both normal captions and text embedded in the signature/effect artwork; hiding the existing caption alone has not resolved the reported case.
- [x] Retain the character geometry, movement and nonverbal effects. Scope this suppression to end-of-round results so other intended character dialogue is preserved.

## Verification

Existing character/playback and results event checks only if timing changes; TypeScript/asset/build checks as appropriate. Owner checks the previously affected character/move. No agent browser checks or visual snapshot tests.

## Source

Owner: “When it enters the character is doing a move (as desired) but text like ‘cell shock’ is showing up next to them.”

## Implementation

Results explicitly disable avatar dialogue rendering; removed the now-redundant caption CSS concealment. Inspected all generated SVG text: only formula symbols/glyphs, no move names or catchphrases. Kept those nonverbal effects, geometry and playback unchanged. No timing changes or new cosmetic mirror tests. Owner appearance check pending; no agent browser checks.

Verification:280tests/31files and full check passed (type/assets/tools/root+prefix audits). Spec/standards reviews:0 findings each. Source 63aff6c90489fcfae592b852e2efb408bd2321d3 published via workflow 49728406241; check/deploy/publish success. Owner appearance check pending.
