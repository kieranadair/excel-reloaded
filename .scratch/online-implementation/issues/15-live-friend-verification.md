# Live friend-room verification and empty-body join fix

Type: bugfix / verification
Status: ready-for-human
Completion: implemented and live service verification passed

Owner explicitly authorized agent live checks as an exception to browser rules.
Use temporary scripted service clients; no leaderboard writes or key logs.
Scope: deployed create/join, two seats/shared deck, ready/countdown, miss/damage,
same-seat reconnect, KO, mutual rematch, explicit Quit/frozen rival/forfeit.

Found: production create200/join503. Validation consumed an empty POST stream,
then forwarding reused that disturbed Request. Existing adapter test used a
null body and missed it. Zero-byte body regression reproduces503. Fresh empty
internal POST after validation fixes it; socket upgrade headers preserved.
13 focused room/request tests and TypeScript pass; live repeat pending deploy.

## Results
Published4cacb57/run49470564962; full248tests/29files and check/deploy success.
Live two-client service flow passed all scoped checks including actual KO,
same-room rematch and explicit Quit/frozen rival/forfeit. Third seat refused.
Temporary clients closed the room; no leaderboard writes/capabilities recorded.
Visual/keyboard feel/audio not tested; owner acceptance remains separate.
Evidence: docs/evidence/friend-battle-release.json liveServiceVerification.
