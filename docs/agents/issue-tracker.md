# Local issue tracker

Active issues and specs live under `.scratch/<feature>/`:

- `spec.md`: current feature specification.
- `issues/NN-slug.md`: one ticket per file, numbered within the feature.
- `session.json`: `{"status":"active","purpose":"short objective"}`.

Each ticket records its type, question or scope, acceptance criteria,
blockers and `Status:` using [triage-labels.md](triage-labels.md).
Record completion and user acceptance separately from triage status.
Append meaningful comments/results under an Answer or Comments heading.
A blocker is cleared by recorded completion, rather than a new triage label.

When a skill says publish/fetch a ticket, write/read the corresponding file.
For wayfinding, `map.md` links to child tickets and summarizes current decisions.

At feature completion, extract durable decisions/evidence and purge completed
scratch files per [../WORKFLOW.txt](../WORKFLOW.txt). Git history preserves
closed tickets; scratch is an active queue rather than a permanent archive.
