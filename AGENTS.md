## Agent skills

### Issue tracker

Issues and specs live as local Markdown files under `.scratch/<feature-slug>/`. See `docs/agents/issue-tracker.md`.

### Triage labels

Use `needs-triage`, `needs-info`, `ready-for-agent`, `ready-for-human`, and `wontfix` as issue status values. See `docs/agents/triage-labels.md`.

### Domain docs

Use a single-context layout: root `GLOSSARY.md` and `docs/adr/`. See `docs/agents/domain.md`.

## User working rules

Read `WORKING_RULES.txt` before implementation or review. Full-screen laptop/monitor play only; no half-screen verification. Self-explanatory code and no Markdown in application code. Cheap/fast automated checks only; every browser check belongs to the user. Use concise feedback questions, temporary mockup sites or structured user-returned results as useful. These rules supersede older browser-check exceptions and layout checklists.
