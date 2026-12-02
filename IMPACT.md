# CareRelay impact case

CareRelay is an early open-source project. This document distinguishes the problem we are addressing, the impact we intend to create, and the evidence we have not yet earned.

## The gap

A person may communicate differently under stress, depend on specific routines or equipment, or need supporters to recognize non-obvious signs of pain and distress. That knowledge is frequently spread across documents and people. A failed handover can remove agency, delay effective support, and make an already difficult situation more frightening.

Existing communication and hospital passports are valuable, but they are often document templates. CareRelay explores a complementary approach: a portable, structured, offline-first profile with focused views for different situations and an open data format.

## Intended outcomes

CareRelay aims to help a person and their chosen supporters:

1. explain communication preferences without starting from zero at every handover;
2. keep essential support information available during connectivity failures;
3. share only the information relevant to a particular situation;
4. move their information between tools instead of being locked into one service;
5. review and correct the profile together, in language that preserves agency.

## Why open source matters

Support information can be deeply personal. The software handling it should be inspectable, self-hostable, and replaceable. An open schema also creates the possibility of interoperability between community tools without forcing people into a single vendor account.

## Current evidence

The repository currently demonstrates a functional public MVP, an offline-capable installation path, local data controls, a versioned profile format, and documented safety boundaries.

It does **not** yet have validated adoption figures, clinical validation, formal accessibility certification, or published user-outcome research. We will not manufacture those claims.

## What we need to validate next

- structured feedback from AAC users and people with lived experience of support handovers;
- review by accessibility specialists and support professionals;
- task-based usability testing across keyboard, screen reader, switch access, zoom, and mobile use;
- tests of offline recovery, profile migration, printing, and import/export reliability;
- clear consent and redaction patterns for sharing different views;
- community governance for language, schema changes, and translations.

## How progress will be reported

Public milestones, limitations, and known gaps belong in the repository. When real usage evidence exists, we will report the method and context alongside the result instead of presenting vanity metrics.

## Contribute evidence, not personal data

Feedback is welcome through GitHub issues, but never include real medical, contact, or care information. Describe the workflow, failure mode, or accessibility barrier using fictional examples.

