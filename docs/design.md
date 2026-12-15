# Design

How injeraye looks and why. The values live in one file, `injeraye-frontend/src/app/tokens.css`; the components in
`injeraye-frontend/src/ui/`; and every one of them is shown on one page, `/design`, in development. This page says
what they are for. A change to any of it starts as a proposal on the design canvas (`/propose-design`), and is built
only once the owner has chosen it.

## 1. The direction: Jacaranda

Chosen by the owner on 15 December 2026, from two rounds drawn on the design canvas: round one (Tibeb, Ledger, Buna)
was set aside as dated, and round two offered Jacaranda, Adey and Mesob. Each was drawn on the same three screens: the
apply form on a 360px phone in Amharic, an employer's shortlist on a desktop, and a recruiter's applicant list on a
laptop.

**Calm precision.** White, ink and one soft violet, the colour of the jacaranda trees that flower along Addis Ababa's
streets. Type and spacing do the work; there is almost no decoration.

- **The main action is ink**, a near-black button. There is one per screen.
- **Violet marks what is current, selected or focused,** and nothing else: the chosen answer, the open stage, the
  field being typed in, the keyboard's place.
- **A state is said three ways:** colour, a sign and words. Nobody has to tell green from red.
- **Plain words, in Amharic first.** Ethiopic runs taller and longer than Latin, so every screen is drawn in Amharic
  and has room for it.
- **Nothing a person presses is smaller than 44px.** Focus is always visible. Zoom is never disabled.
- **Light pages for 3G:** no pictures for decoration, two fonts, and one stylesheet.

## 2. Colour

| Token | What it is for |
|---|---|
| `--colour-surface` | White: cards, fields, the shortlist |
| `--colour-ground` | Paper: the page behind surfaces, quiet fills, the office's navigation |
| `--colour-text` | Ink: text, and the main action (`--colour-action`) |
| `--colour-text-muted` | Words that matter less: hints, dates, counts |
| `--colour-line`, `--colour-line-strong` | Dividers and edges; the resting edge of a choice |
| `--colour-field` | The edge of a field or a radio ring |
| `--colour-accent` | Violet: current, selected, focused |
| `--colour-accent-text` | Links, and words on a violet tint |
| `--colour-accent-tint` | Bloom: the focus halo, monograms, the current place in a list |
| `--colour-accent-wash` | A selected row or choice |
| `--colour-ok`, `--colour-warn`, `--colour-danger` | Done or met; still awaited; went wrong. `--colour-warn-tint` is the ground of a deadline |
| `--colour-watermark` | The shortlist's watermark: present, never in the way |

Every pair of words and ground the design uses passes WCAG AA: 4.5:1 for words, 3:1 for the edge of a control.
`designTokens.test.ts` works the ratios out from `tokens.css`, so a colour that breaks a pair fails the build. A raw
colour anywhere else fails `rawColours.test.ts`.

## 3. Type

**Instrument Sans** sets Latin letters and numbers, and **Noto Sans Ethiopic** sets Ethiopic. Both are under the SIL
Open Font License, and both are served from our own host, so no request goes to another site.

| | Instrument Sans | Noto Sans Ethiopic |
|---|---|---|
| Letters | Latin | Ethiopic only |
| Weights | 400 to 600, one variable file | 400 to 600, one variable file |
| Size | 30 KB | 194 KB |
| Fetched | On every page | Only when an Ethiopic letter is on the page |

- Text shows at once in the phone's own fonts and changes to ours when they arrive (`font-display: swap`). The build
  fingerprints both files, so a browser keeps them after the first visit.
- Noto Sans Ethiopic's width axis is left out: it would add 129 KB for a narrower letter. Amharic is set at its
  normal width.
- Sizes run from `--font-size-caption` (13px) to `--font-size-display` (36px). What a person types is
  `--font-size-input` (17px): below 16px, a phone zooms in.
- Ethiopic needs room: body text has a line height of 1.55, headings 1.35, and nothing that holds text has a fixed
  height.

**To fetch the fonts again,** ask Google Fonts' CSS for `Instrument+Sans:wght@400..600` and
`Noto+Sans+Ethiopic:wght@400..600` with a current browser's user agent, and take the files of the `latin` and
`ethiopic` subsets. Their `unicode-range` goes into `src/app/fonts.css`, and the licence from the `google/fonts`
repository goes beside each file.

## 4. Space, shape and size

- **Space** comes in steps of 4px, `--space-1` to `--space-12`.
- **Corners grow with the thing they round:** a segment inside a group 8px, a quiet button 10px, fields, buttons and
  choices 12px, the phone's main button 14px, a raised panel 18px.
- **Controls** are 48px tall on a desktop (`--size-control`) and 54px on a phone (`--size-control-large`). Nothing is
  under `--size-target`, 44px.
- **Elevation** is an edge first, then a soft shadow the colour of ink: `--shadow-edge`, `--shadow-lifted`,
  `--shadow-raised`.
- **Widths:** a phone is 360px (`--width-phone`), a page's content runs to 1216px (`--width-page`), and a paragraph
  stays under about 80 letters a line (`--width-reading`).

## 5. Components

All are built on React Aria Components, which bring the keyboard, focus and screen reader behaviour, and styled only
with the tokens. They live in `injeraye-frontend/src/ui/`.

| Unit | Components |
|---|---|
| `icon` | `Icon`: a small set of line signs. Hidden from screen readers beside words; named when it stands alone |
| `controls` | `Button` (primary in ink, secondary, quiet; regular or large), `TextField` (one line or several), `ChoiceGroup` (answers as large radio cards, in one or two columns), `Segmented` (the stages of a list, with counts), `TextLink` |
| `content` | `Status` and `Badge` (a state in colour, sign and words), `Notice`, `Monogram` (a person's initials), `Steps` (progress), `Surface` |
| `catalogue` | The `/design` page: every token and component, in both languages, with the words of real screens. It answers 404 in production |

A field says what went wrong in words, under the field, tied to it for a screen reader. A choice that has not been
made says so the same way.

## 6. Patterns that arrive with their screens

The canvas drew these on the three screens. Each is built when its screen is, from the components above.

- **The watermark.** The employer's shortlist is marked, faintly and at a slant, with the hotel's name and the date,
  so a screenshot that travels says where it came from.
- **The trust ladder.** A candidate's trust level shows as its place among the six levels of the requirements, with
  the checks behind it, never as a bare word such as "high".
- **The comparison grid.** The shortlist shows candidates side by side, one column each, with the same facts in the
  same rows: level, experience, trust and checks.
- **Triage list and detail.** The recruiter's applicant list on the left, the open applicant on the right, the stages
  above as a `Segmented` control.

## 7. Where the build differs from the canvas

- **Amharic at normal width.** The canvas narrowed Ethiopic to 92%; that needs the width axis (section 3).
- **44px at the least.** The office's 36px and 40px controls on the canvas are 44px or more in the build.
- **Spacing on the 4px step.** Odd values on the canvas, such as 14px or 18px, round to the nearest step.
- **Hover and disabled states,** which the canvas did not draw, fade the control (`--opacity-hover`,
  `--opacity-disabled`).

## 8. Next

- Cut Noto Sans Ethiopic down to the letters Amharic uses, which would shrink the 194 KB file.
- Let a phone that already has Noto Sans Ethiopic use its own copy, through `local()` in `fonts.css`, once checked
  on the cheap Android phones the pilot's jobseekers use.
