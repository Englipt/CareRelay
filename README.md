# CareRelay

**An offline-first care passport for safer support handovers.**

[Open the app](https://englipt.github.io/CareRelay/) · [Read the impact case](IMPACT.md) · [See the roadmap](ROADMAP.md) · [Contribute](CONTRIBUTING.md)

CareRelay is a local-first, installable web app for people who need reliable communication and support handovers. It gives a new caregiver, teacher, support worker, or emergency responder a concise account of how to communicate, what helps, what causes distress, and what must not be missed.

The current MVP runs entirely on the user's device. After the first visit it can be installed and opened without an internet connection. It stores data in local browser storage, exports a portable JSON profile, and produces focused emergency and caregiver views.

## The problem

Essential support knowledge is often scattered across PDFs, paper folders, messaging threads, and the memory of one familiar caregiver. That creates a fragile handover: when the usual person is unavailable, the next supporter may not know how the person communicates, what a distress signal means, or which routines and equipment are essential.

CareRelay keeps that information in one portable profile which can remain available on the person's own device when connectivity is poor or absent.

## Who it is for

- people who use AAC or communicate in non-speaking ways;
- disabled and neurodivergent people who rely on consistent support;
- family caregivers coordinating with schools, respite care, or support workers;
- people moving between home, education, community, and care settings;
- anyone who needs a clear, portable way to explain support preferences under stress.

CareRelay is designed to preserve the person's voice and agency. A profile describes confirmed preferences and support needs; it does not infer a diagnosis or decide what is best for someone.

## What the MVP does

- works as an installable progressive web app after one successful online load;
- keeps profile data in local browser storage, without an account or analytics;
- provides focused everyday, caregiver, and emergency views;
- imports and exports a versioned, human-readable JSON profile;
- validates imported files and explains errors before replacing local data;
- migrates supported older profiles to the current version without discarding content;
- tracks when the profile was reviewed and warns when the next review is due;
- creates a user-selected, standalone sharing copy without uploading profile data;
- offers named sharing presets for everyday support, safety handovers, and full profiles;
- supports printing, local backup, and explicit permanent deletion;
- includes a fictional demo profile so the public app contains no real care data.

## Try it

[Open the public CareRelay app](https://englipt.github.io/CareRelay/)

No account is required. The public demo contains fictional information and the application can also be deployed on any static host.

## Why not just use a PDF?

A PDF is useful for sharing, but it is easy to lose, duplicate, or leave outdated. CareRelay adds structured validation, situation-specific views, offline installation, portable data, and an explicit path for future compatibility and redaction controls. Printing remains available because paper is still the right fallback in many settings.

CareRelay is not a medical record system and does not generate medical advice. It records confirmed information supplied by the person and their chosen supporters.

## Trust and safety boundaries

- No medical advice, diagnosis inference, or generated emergency instructions.
- No mandatory cloud, account, telemetry, or advertising layer.
- No real personal information in public fixtures, screenshots, or issues.
- No claim that an offline browser app can replace a verified emergency plan.
- No claim of clinical validation: this is an early public MVP seeking co-design and accessibility review.

See [SECURITY.md](SECURITY.md) for the current security model and [IMPACT.md](IMPACT.md) for the intended impact and the evidence we still need to gather.

## Run locally

Serve the `dist` directory over HTTP so the service worker can provide offline support. For example, run `npx http-server dist`.

```bash
npx http-server dist
```

Then open the local URL printed by the server. No build step or runtime dependencies are required.

## Architecture

The MVP is deliberately small: static HTML, CSS, and JavaScript in `dist/`, a service worker for offline caching, browser storage for local data, and a draft JSON Schema in `schema/`. There is no application backend.

This makes the project easy to audit and self-host, but it also means that device security, backups, and safe handling of exported files remain the user's responsibility.

## Principles

- The person is more important than the record.
- No account, telemetry, or cloud storage is required.
- Core features continue to work offline after the first successful load.
- Medical information is recorded, never inferred.
- Every profile is portable and human-readable.
- Different situations should reveal only the information needed for that situation.

## Data format

The draft JSON Schema lives at `schema/carerelay-profile.schema.json`. The format is intentionally small while the project is validated with users and specialists.

Profiles use a versioned, plain JSON format and can be exported from the app at any time. The schema is designed to evolve through co-design rather than assume that one template fits every person or care setting.

Profile migration, validation, review-state, and redacted sharing logic have dependency-free Node tests in `test/profile-utils.test.js`. Run them with `node test/profile-utils.test.js`.

## Contributing

CareRelay is at an early stage. Feedback from AAC users, disabled people, family caregivers, support workers, educators, clinicians, accessibility specialists, and developers is especially valuable. See [CONTRIBUTING.md](CONTRIBUTING.md) before opening an issue or pull request.

Please do not include real personal, medical, or contact information in issues, screenshots, test fixtures, or pull requests.

## Status

Public v0.4 MVP. Do not rely on CareRelay as the only source of emergency or clinical information. Offline availability depends on completing one successful online load on each device. See [ROADMAP.md](ROADMAP.md) for the next milestones.

## License

MIT

