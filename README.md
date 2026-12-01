# CareRelay

CareRelay is a local-first, installable care passport app for people who need reliable communication and support handovers.

The current MVP runs entirely on the user's device. After the first visit it can be installed and opened without an internet connection. It stores data in local browser storage, exports a portable JSON profile, and produces focused emergency and caregiver views.

## Live app

[Open CareRelay](https://carerelay-care-passport.effortlesslorikeet5.chatgpt.site)

The hosted preview currently requires ChatGPT sign-in. The application itself does not require an account and can be deployed on any static host.

## Why CareRelay exists

Critical knowledge about a person's communication, routines, distress signals, mobility, equipment, and emergency support is often fragmented across documents or held by one regular caregiver. CareRelay turns that knowledge into a portable, human-readable profile that remains available when connectivity or the usual supporter is not.

CareRelay is not a medical record system and does not generate medical advice. It records confirmed information supplied by the person and their supporters.

## Run locally

Serve the `dist` directory over HTTP so the service worker can provide offline support. For example, run `npx http-server dist`.

```bash
npx http-server dist
```

Then open the local URL printed by the server. No build step or runtime dependencies are required.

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

## Contributing

CareRelay is at an early stage. Feedback from AAC users, disabled people, family caregivers, support workers, educators, clinicians, accessibility specialists, and developers is especially valuable. See [CONTRIBUTING.md](CONTRIBUTING.md) before opening an issue or pull request.

Please do not include real personal, medical, or contact information in issues, screenshots, test fixtures, or pull requests.

## Status

Early prototype. Do not rely on CareRelay as the only source of emergency or clinical information. Offline availability depends on completing one successful online load on each device.

## License

MIT

