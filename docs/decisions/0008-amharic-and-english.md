# 0008. Amharic and English from the first screen

Status: Accepted, 2026-12-15

## Context

Many jobseekers read Amharic first, and every screen and message must be in Amharic and English (NF-01). Adding a
language later means finding every string by hand. Ethiopia uses its own calendar and its own clock, and an interview
time read on the wrong clock is six hours off.

## Decision

- **Every screen, message and paper is in Amharic and English from the first screen,** through the company's language
  engine, `trivium-i18n`: its Java half on the server and its TypeScript half in the browser.
- **Messages live in catalogs beside the code,** in Unicode MessageFormat 2.0. No text a person reads is written in
  code, and no sentence is built from pieces.
- **CI refuses** a missing translation, a mismatched placeholder and text written in code.
- **Amharic is reviewed by a native speaker** before a release, through the engine's export and its review policy.
- **Dates** show in the Ethiopian or Gregorian calendar, as the person chooses. **Interview times** show the Ethiopian
  clock beside the international one.
- **Printed papers** use `trivium-document`, which embeds Ethiopic fonts.
- **SMS templates** are kept short: an Amharic SMS fits 70 characters, not 160.

## Consequences

Good:

- No retrofit, ever. A third language is a new catalog.
- The server and the browser format the same value the same way.

Bad:

- Every new text costs a translation and a review before it ships.
- Amharic SMS cost more per message than English ones.
