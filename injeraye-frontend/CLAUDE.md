# injeraye frontend

One Next.js app with three areas: **public** (anyone and jobseekers, on cheap phones and 3G, often inside Telegram),
**employer** (a hiring organization's people, on a desktop) and **office** (the Company's staff). This file holds the
rules that are costly to miss.

## Stack

Next.js 16 (App Router) · React 19 with the React Compiler · TypeScript 6 · pnpm 10 · Node 24. Tests are vitest.
React Aria Components for accessible controls, styled only with our tokens. Dev and start serve port 3090; `/api/**`
is forwarded to the backend (`INJERAYE_API_ORIGIN`, default `http://localhost:8090`).

## Commands

| Task | Command |
|---|---|
| The gate | `pnpm lint && pnpm typecheck && pnpm test && pnpm i18n:check && pnpm api:check && pnpm build` |
| Run it | `pnpm dev` (stop it before `pnpm build`: one heavy job at a time) |
| API types from `../contracts/*.json` | `pnpm api:types` (commit the result; `pnpm api:check` fails when stale) |
| Amharic for a release | `pnpm exec trivium-i18n check src --policy am=reviewed` |
| Fingerprint Amharic after its English changed | `pnpm exec trivium-i18n stamp <messages folder> --language am` |

## Layers: what may import what

`src/architecture/layers.ts` is the one map; `boundaries.test.ts` enforces it, and ESLint reads the same map.

| Layer (folder) | May import |
|---|---|
| ui (`src/ui`) | ui, shared |
| shared (`src/shared`) | shared |
| clients (`src/clients`) | shared, clients |
| domain (`src/domain`) | ui, shared, clients, domain |
| features (`src/features`) | ui, shared, clients, domain, **its own unit only** |
| areas (`src/areas`) | ui, shared, domain, features, its own unit |
| routes (`src/app`) | areas, ui, shared |
| architecture | nothing: it is tooling |

- A **unit** is a direct subfolder of a layer, such as `src/features/apply`. Its front door is `index.ts`; nothing
  outside imports past it. A file directly in `clients`, `domain`, `features` or `areas` is refused.
- Two features, or two areas, never import each other. Move the shared part down, or compose them one layer up.
- No import cycles between units. A new top-level folder under `src/` needs its line in `layers.ts`.
- The areas are `public`, `employer` and `office`, one per entrance.
- **The session** is `domain/session`: one per tab, its access token in memory only, renewed from IAM's HttpOnly
  cookie one call at a time (the refresh token is single-use). An office screen takes its token from there; nothing
  ever writes a token to storage. `src/proxy.ts` sends a browser with no session cookie to `/office/sign-in`.
- There is no baseline and no exception list. A violation fails with the import line and the fix: restructure.

## Strict by default

- TypeScript `strict`, `noUncheckedIndexedAccess`, `exactOptionalPropertyTypes`, `noImplicitOverride`,
  `noFallthroughCasesInSwitch`. No `any`.
- ESLint: `eslint-config-next`, `jsx-a11y` strict, `typescript-eslint` strictTypeChecked. No Prettier.
- **Suppressions hold at 0**: no `eslint-disable`, `@ts-ignore`, `@ts-expect-error` or `@ts-nocheck`
  (`suppressions.test.ts`). Fix the code.
- No new dependency without asking. A package that is not in `package.json` fails the boundary test.
- A generated file (`src/clients/api/<entrance>.ts`) is never edited by hand.

## Two languages from the first screen

- Every word a person reads comes from a catalog: `messages/en.json` and `messages/am.json` beside the unit (or
  `src/app/messages/` for route files), bound once with `defineMessages` from `@/shared/i18n`.
- English is written first, with a `description` saying who reads it and where. Amharic is plain, everyday
  Amharic, in Ethiopic letters, with the fingerprint of the English it translates (`trivium-i18n stamp`).
- `noHardcodedText.test.ts` refuses words in code; `messageCatalogs.test.ts` refuses a missing language, a missing
  id or a mismatched variable. Never build a sentence from pieces.
- Only `src/shared/i18n` imports the language engine (`@gutu-dagmawi/trivium-i18n`). Dates, times and numbers are
  formatted by the engine, never by `Intl` or `toLocale*`: it writes the Ethiopian calendar and clock.
- A request's language: the `injeraye-language` cookie, then Accept-Language, then Amharic.
- Ethiopic needs room: line-height at least 1.5 (headings 1.35), never a fixed height on text.

## Design first

- **No UI change without an accepted `/propose-design` proposal**, drawn from the current tokens in
  `src/app/tokens.css`. The proposal comes before the plan, and the plan before the code.
- **Every colour is a token.** A raw colour (hex, `rgb()`, `hsl()` and the like) anywhere but `tokens.css` fails
  `rawColours.test.ts`. A new token arrives only through an accepted proposal.
- **The direction is Jacaranda** (`docs/design.md`): the main action is ink, violet marks only what is current,
  selected or focused, and a state is said in colour, a sign and words. `designTokens.test.ts` proves every pair of
  words and ground passes WCAG AA, and refuses a `var(--name)` that `tokens.css` does not declare.
- **Build screens from `src/ui`:** `controls` (Button, TextField, PasswordField, CodeField, ChoiceGroup, Segmented,
  TextLink, LanguageSwitch), `content` (Status, Badge, Notice, Alert, Checklist, Monogram, Steps, Surface, QrCode,
  Wordmark, EmptyState), `navigation` (SideNav, NavLink, AccountMenu, AccountPanel, NavSheet) and `icon`. Join class names with `cx` from `@/ui/classNames`:
  a CSS module's class is `string | undefined` under our compiler settings. `pnpm dev`, then `/design`, shows them
  all; it answers 404 in production.
- A prop that takes a keyword, not words (`variant`, `size`, `icon`, `tone`), is listed in `noHardcodedText.test.ts`;
  any other string given to a prop counts as text.
- **Fonts** are self-hosted in `src/app/fonts/` and declared in `src/app/fonts.css`: Instrument Sans (Latin, 30 KB)
  and Noto Sans Ethiopic (Ethiopic, 194 KB, fetched only when Ethiopic is on the page). No font from another site.
- Usable from 360px, mobile first; 44px touch targets; never disable zoom or a focus outline; every control is
  reachable and named. Public pages stay small: they load on 3G.
