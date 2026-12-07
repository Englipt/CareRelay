# CareRelay roadmap

CareRelay is developed in small, reviewable releases. Priorities are shaped by accessibility, privacy, and consent rather than feature count.

## v0.2 — trustworthy public demo

- Public static deployment with no account requirement
- Fictional demonstration profile
- Validated JSON import with actionable errors
- Clear local-data backup and deletion controls
- Keyboard and screen-reader review of primary flows

## v0.3 — controlled sharing and reliability

- Explicit last-reviewed and next-review status
- Review warnings for missing, due-soon, and overdue profiles
- User-selected standalone HTML sharing copies with no server upload
- Backward-compatible migration from profile format 0.1 to 0.2
- Honest offline-ready status after service-worker activation
- Dependency-free tests for migrations, validation, review state, and redaction

## Next

- Automated browser tests for editing, import/export, printing, and offline reload
- Compatibility documentation and reusable conformance fixtures
- Translation architecture and community-reviewed language packs
- Co-design feedback from disabled people, AAC users, families, and support workers

## v0.4 — situation-based handovers

- Named sharing presets for everyday support, safety handovers, and full profiles
- Explicit section review before each local sharing-copy download
- Situation-specific filenames that remain understandable outside CareRelay

## Boundaries

CareRelay will not infer diagnoses, recommend treatment, or silently send profile data to a server. New features must preserve a useful offline, accountless core.

