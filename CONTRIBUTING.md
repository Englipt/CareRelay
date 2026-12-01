# Contributing to CareRelay

CareRelay should be designed with people, not merely for them. Contributions are welcome, but lived experience, consent, accessibility, and safety take priority over feature volume.

## Useful contributions

- usability feedback from people who use support or communication passports;
- accessibility testing with keyboards, screen readers, switch access, zoom, and high-contrast settings;
- improvements to the open profile schema and portability tooling;
- offline reliability and cross-browser fixes;
- clear documentation and careful translations;
- small, well-tested fixes linked to an issue.

## Before opening a pull request

1. Open or comment on an issue for significant changes.
2. Keep the application usable without a network connection.
3. Do not add analytics, mandatory accounts, trackers, or remote storage.
4. Do not generate diagnoses, medication instructions, emergency protocols, or other medical advice.
5. Test keyboard navigation and a narrow mobile viewport.
6. Run `node --check dist/app.js` and `node --check dist/service-worker.js`.

## Privacy

Never submit real personal, medical, contact, or care information. Use clearly fictional examples in screenshots and test data.

## Communication

Describe observable behaviour and confirmed support needs. Avoid language that removes agency, assumes intent, or reduces a person to a diagnosis.
