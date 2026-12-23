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
| `--colour-scrim` | Ink at 32%, dimming the page behind a sheet opened over it, such as the office's menu on a phone |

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
  stays under about 80 letters a line (`--width-reading`). A card that holds one form, such as staff sign-in, is 480px
  (`--width-card`). The office's navigation down the left is 240px (`--width-rail`).
- **The square to scan** (a QR code for an authenticator app) is 160px (`--size-qr`), large enough for a phone's
  camera to read from a screen.

## 5. Components

All are built on React Aria Components, which bring the keyboard, focus and screen reader behaviour, and styled only
with the tokens. They live in `injeraye-frontend/src/ui/`.

| Unit | Components |
|---|---|
| `icon` | `Icon`: a small set of line signs. Hidden from screen readers beside words; named when it stands alone |
| `controls` | `Button` (primary in ink, secondary, quiet; regular or large), `TextField` (one line or several), `PasswordField` (with a Show button inside it), `CodeField` (a code typed into boxes, in two groups), `ChoiceGroup` (answers as large radio cards, in one or two columns), `Segmented` (the stages of a list, with counts), `TextLink`, `LanguageSwitch` |
| `content` | `Status` and `Badge` (a state in colour, sign and words), `Notice`, `Alert` (what went wrong with a whole form), `Checklist` (what something still needs, ticked off as it is met), `Monogram` (a person's initials; regular, or small beside an email), `Steps` (progress), `Surface`, `QrCode`, `Wordmark`, `EmptyState` (a place with nothing in it yet, and what will fill it) |
| `navigation` | `SideNav` and `NavLink` (an area's sections down the left, the page open now marked), `AccountMenu` (the person signed in, opening their account's actions), `AccountPanel` (the same laid out in full), `NavSheet` (the navigation as a sheet over the page, on a phone) |
| `catalogue` | The `/design` page: every token and component, in both languages, with the words of real screens. It answers 404 in production |

A field says what went wrong in words, under the field, tied to it for a screen reader. A choice that has not been
made says so the same way.

**A code is typed into boxes**, in two groups, the way the app or the email shows it: 3 and 3 for an authenticator
app's six digits, 4 and 4 for an emailed code such as `K7QM-3XPA`. One real field lies over the boxes, so pasting a
whole code, a phone's one-time-code autofill and a screen reader all meet a single field; the boxes only draw it, and
the next box to fill takes the violet edge. The boxes take only what a code can hold: digits for the app, and for an
emailed code the capitals and digits IAM uses, which leave out I, L, O, 0 and 1. A recovery code (ten characters) is a
plain text field.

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

## 7. Staff sign-in

Chosen by the owner on 16 December 2026 from three frames drawn on the design canvas (pages "INJ-8 sign-in: A,
revised" and "INJ-8 sign-in: set aside"): **A, a quiet card**, with two fixes the owner asked for. The fields line up
on the card's two edges as the built `TextField` draws them, and codes are typed into boxes.

- **One front door,** `/office/sign-in`: the wordmark and the language switch above one card on the ground colour. On
  a phone the card's frame goes and the form sits on the page.
- **One step a screen,** each with one main action: the email and password; the code from the app (or a recovery
  code); "Forgot your password?", which asks for an emailed code; and choosing a password with that code, its rules
  ticked off as it is typed.
- **The first sign-in has three steps,** with a bar that says "Step 2 of 3": the code IAM emails to show the address
  is the person's; adding the app, by the square to scan or the key typed in groups of four; and the recovery codes,
  shown once, to copy or print.
- **The words follow IAM.** "Forgot your password?" is word for word the link IAM's emails name, in both languages,
  and a test holds the two together. A wrong password and a locked account get the same answer, so the screen never
  says whether an account exists.
- **The password rules are IAM's own,** counted as IAM counts them: 12 to 128 characters, with a capital, a small
  letter, a number and a sign. IAM counts an Amharic letter as a sign, so a password in Amharic letters alone cannot
  pass; that rule belongs to IAM.

## 8. The office shell

Chosen by the owner on 22 December 2026 from two frames drawn on the design canvas (page "INJ-9 office shell:
proposed"): **A, the rail**, over B, a top bar. The rail holds every section the office will have, in Amharic,
without cutting a word, and is the shape the Jacaranda direction drew for the applicant list.

- **The rail** runs down the left on the ground colour: the wordmark, then the sections, then the person signed in at
  its foot. The page open now is a lifted white tab with a violet sign.
- **A section shows once it exists,** and only to the roles that may use it. Today there is the first page alone; the
  rest arrive with their screens.
- **The person is shown by email and role,** because IAM's `/office/me` sends nothing else. Pressed, they open a menu
  to switch the language or sign out. Signing out ends the session in IAM and returns to sign-in; if IAM cannot be
  reached, the page says plainly that the person is still signed in, so nobody leaves a shared computer signed in.
- **On a phone, or any window under 768px,** the rail goes. A bar with a Menu button opens it as a sheet over the
  dimmed page, with the person and their actions laid out in full at its foot.
- **Nothing of the office shows to someone signed out.** A browser with no session cookie is sent to sign-in before
  the page is sent; otherwise only the ground and the wordmark show while the session is renewed and IAM asked who is
  signed in. A session that has ended returns to sign-in with a notice, then to the page the person was on. This is
  checked once, when the office opens: moving between its pages keeps the frame and what is on the page.
- **For the keyboard,** a "Skip to the page" link comes first, and shows only when reached.

The owner left the board's open questions to the defaults drawn: no name for staff (IAM has none), the three tokens
the board named, and the new icons (`home`, `menu`, `close`, `exit`, `up`).

## 9. Employers in the office

Chosen by the owner on 23 December 2026 from two options drawn on the design canvas (page "INJ-20 employers:
proposed"): **A, a list, then each employer's own page**, over B, the list and the employer side by side. The pilot has
a handful of founding partners, verified over days, so each employer gets the whole page.

- **The list** shows each employer with its location, its sites, what it still needs before its first post, and its
  state: being verified, or ready for posts. A `Segmented` control filters by state, and a search field finds one by
  name.
- **Recording an employer** is a page of its own: the legal name as on the trade licence, the location, the TIN and at
  least one site. A field says what is wrong under it, such as a TIN that is not 10 digits. Recording starts nothing
  outside the office: no post, no account, no message. The employer's people get their accounts later, in Shortlist.
- **The employer's page** puts the posting rule first, on the warn tint while posts are not yet allowed, as a
  `Checklist` of what is met and what is not. Below it, in two columns: the service agreement and the sites, then the
  trade licence and the TIN.
- **The posting rule (BR-07):** the trade licence and the TIN checked, at least one site visited and found suitable,
  and the service agreement signed. A site not yet visited says that it gets no post until it is.
- **Every check, visit and signature is a fact written once,** shown with its date and the person who recorded it.
  "Correct this" adds a new record beside it; the page shows the latest.
- **A site visit** is recorded in a dialog: the date, what was found (suitable or not, as two large choices) and an
  optional note for recruiters. On a phone, at the site, the same form is a page of its own.

The owner left the board's open questions to the defaults drawn:

- **The licence** is its number and expiry date, checked by eye against the original. No scan is kept yet. Its expiry
  is shown, not enforced.
- **One name,** as recorded. A site is a name only, as usm's branch holds it.
- **The agreement** is recorded as signed on paper, with its date and the terms version. Fees, the signatory and
  signing in Shortlist arrive with the agreement record.
- **Dates** follow the person's calendar (NF-05). Until that setting is built, Amharic shows the Ethiopian calendar
  and English the Gregorian.
- **New icons:** search, pin, back, chevron, document, signature, visit and clock. No new token.

## 10. Where the build differs from the canvas

- **Amharic at normal width.** The canvas narrowed Ethiopic to 92%; that needs the width axis (section 3).
- **44px at the least.** The office's 36px and 40px controls on the canvas are 44px or more in the build.
- **Spacing on the 4px step.** Odd values on the canvas, such as 14px or 18px, round to the nearest step.
- **Hover and disabled states,** which the canvas did not draw, fade the control (`--opacity-hover`,
  `--opacity-disabled`). A button that is sending fades the same way.
- **Staff sign-in:** the card's padding is 32px (`--space-8`), where the canvas drew 40px, which is not a step. On a
  phone its fields and main button stay 48px tall (the office is used at a desk), where the phone boards drew 54px;
  the code boxes are 54px everywhere.
- **The office shell:** the main area's padding is 32px by 48px, where the canvas drew 40px by 48px. The person's
  initial is the first letter of their email, since staff have no name in IAM.

## 11. Next

- Cut Noto Sans Ethiopic down to the letters Amharic uses, which would shrink the 194 KB file.
- Let a phone that already has Noto Sans Ethiopic use its own copy, through `local()` in `fonts.css`, once checked
  on the cheap Android phones the pilot's jobseekers use.
