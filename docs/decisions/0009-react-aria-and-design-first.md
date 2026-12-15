# 0009. React Aria and our own tokens, design first

Status: Accepted, 2026-12-15

## Context

The screens must be intuitive and elegant, accessible, fast on cheap phones, and consistent across the three areas.
One developer builds them, so a sound base matters more than building every control by hand. Date pickers must offer
the Ethiopian calendar.

## Decision

- **Components are built on React Aria Components:** unstyled, accessible building blocks (buttons, fields, menus,
  dialogs, comboboxes, date pickers) from Adobe. Dates use `@internationalized/date`, which includes the Ethiopian
  calendar.
- **They are styled only with our own design tokens,** in plain CSS: colours, type sizes, spacing, radius and motion.
  A test refuses a raw colour outside the tokens.
- **Design comes first.** Every UI change is proposed on a design canvas, drawn from the current tokens, and built only
  after it is chosen. A new token appears only through a proposal.
- **The first proposal sets the direction:** a few visual directions, drawn on a phone, a desktop and a laptop screen,
  in Amharic and English. The one chosen becomes `docs/design.md` and the tokens.

## Consequences

Good:

- Accessibility (keyboard, focus, screen readers) comes with the base, not by hand.
- The look is our own, and stays consistent, because every value is a token.
- Decisions about screens are made on a picture, not in prose.

Bad:

- One more dependency to keep up to date.
- A proposal step before every UI change takes time, even for small changes.

Considered and set aside: building every control from scratch (slower, and accessibility is all on us), and a ready-made
styled kit with a utility CSS framework (fast to start, but it looks like many other apps).
