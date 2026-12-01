# Security policy

## Reporting a vulnerability

Please do not open a public issue for a vulnerability that could expose a person's support profile or other sensitive information.

If private vulnerability reporting is enabled for this repository, please use it. Otherwise, contact the maintainer through a non-public channel before sharing technical details. Include reproduction steps, affected browsers, and the expected impact. Do not include real care profiles or personal information.

## Security model

CareRelay is local-first. The current application does not send profile data to an application server. Profiles are stored in the browser's local storage and may be exported by the user as JSON files.

People using CareRelay remain responsible for device security, exported file storage, backups, and deciding who may view a profile.
