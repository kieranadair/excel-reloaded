# Simultaneous knockout draw

Status: ready-for-human
Type: feature
Completion: implemented; 226tests/26files +full pipeline passed; spec/standards reviews no findings; published770c682/run49418100035 check/deploy/publish success; owner visual verification pending

## Scope

If both players land lethal hits at the same authoritative combat timestamp,
resolve a draw. Both avatars charge into the centre, collide and bounce back,
then show a large DRAW! Neither wins nor loses. The series score stays
unchanged (0–0 if neither has won yet). Enter starts a rematch.
A genuinely earlier knockout still wins normally.

## Acceptance criteria

- Resolve all valid attacks at one combat timestamp together before deciding
  knockout. Input processing order must not favour either seat.
- Equal-time lethal hits yield an explicit draw outcome, distinct from an
  unfinished battle. A later attack cannot overturn an earlier knockout.
- Use combat timestamps, not animation contact times, render frames, network
  arrival order or an arbitrary grace window, to determine simultaneity.
- Both avatars meet in the centre and bounce back in the image plane; no
  loser ejection, victory/defeat result or edge-on 3D inversion for a draw.
- Finish the collision presentation before enabling results/replay input.
- Draws add no win or loss to visit-only counters. Future series integration
  preserves the score and replays the undecided round; no fabricated win.
- Fresh Enter starts a rematch using the existing character-selection flow.
- Hidden clocks and ordinary incoming hits retain current behaviour.

## Sequencing and verification

Schedule after09 and before10 friend-room authority, so CPU and future friend
battles share the same deterministic draw rule. Integrate series handling
with11 when that feature exists; no new service or persistence is required.
Supersedes first-KO finality only for attacks at the same combat timestamp
(ADR0015); capture the updated decision when implementing.
Cheap event/clock tests: equal-time lethal hits in either seat order, earlier
KO finality, no counter increment, result/replay gating. Browser appearance
and feel remain owner checks. No browser automation or load-testing work.

Owner companion patch: show a brief X over local inputs after an incorrect key; no penalty or blocking beyond existing recognition rules.
