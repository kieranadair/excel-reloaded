# Character Catchphrases

Status: ready-for-agent
Completion: implemented; pending user visual acceptance

Implement spec section 3 with all eight themes, occasional/no-repeat cosmetic selection and fast tests.

Specification: ../spec.md

## Evidence

Current title/header/page branding is uppercase with the existing split colours. Eight theme-specific pools provide six phrases each, selected through the isolated cosmetic RNG. A minimum three completions separates catchphrases, and selection avoids the last phrase per character. No per-key generic caption or ordinary success slogan remains; signature labels are preserved.

Automated: character-reactions.test.ts — six passed; TypeScript passed. User appearance and cadence check pending. No browser checks performed.

Published: public version33. Implementation complete; user visual/feel acceptance pending.
