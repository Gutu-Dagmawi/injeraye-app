# injeraye

A managed recruitment service for hotels, restaurants and cafés in Addis Ababa. The Company curates vacancies, screens
candidates and introduces a shortlist; the employer pays a fee per hire, a percentage of the first month's salary.
Jobseekers never pay. The pilot runs with founding partners in April–May 2027. What it must do is in
[docs/requirements.md](docs/requirements.md); how it is built is in [docs/architecture.md](docs/architecture.md); why,
in [docs/decisions/](docs/decisions/README.md). Work and its status live in YouTrack (project `INJ`), never in this
repository.

## The repository

| Path | What |
|---|---|
| `injeraye-backend/` | Java 25, Spring Boot 4.1, Spring Modulith; IAM and the Trivium shared modules. Its own [CLAUDE.md](injeraye-backend/CLAUDE.md) |
| `injeraye-frontend/` | One Next.js 16 app, three areas (public, employer, office). Its own [CLAUDE.md](injeraye-frontend/CLAUDE.md) |
| `contracts/` | One OpenAPI file per audience, **generated** from the backend (`./dev contracts`), committed |
| `docs/` | Requirements, architecture, design, decision records |
| `scripts/` | The repository's own checks, Python standard library only |
| `compose.yaml`, `dev` | Local PostgreSQL 17 and Mailpit; the one entry point for local work |

Read-only neighbours, for reference only: `../injeraye-business` (the private business documents; **never copy
anything from it here**), `../trivium-marvels` (where reusable work is built, in its own session and pull request), `../iam-parent`, `../martreza`, `../documed`.

## Laws

1. **The server decides what each party sees.** The disclosure rule lives in one place in the domain. The screen never
   hides a field the server sent; the server never sends what the stage does not allow.
2. **Personal details have one home:** the `candidates` module owns them, kept in its schema or in a marvel only it
   calls. Every other module holds an id, and a marvel others call keeps none at rest.
3. **Facts are written once.** Introductions, consent, evidence, accepted terms, outcomes and frozen fees are never
   edited; a correction is a new record pointing to the old.
4. **Automation is another actor.** Every business step is one idempotent command that a person triggers today and an
   automation may trigger later. The record says which one acted.
5. **Amharic and English, everywhere, from catalogs.** No text a person reads is written in code; no sentence is built
   from pieces. Amharic is reviewed by a person before a release.
6. **Design first.** No screen changes until its design is proposed on a canvas (`/propose-design`) from the current
   tokens and chosen by the owner. Colours, sizes and spacing come only from tokens.
7. **Marvels first.** Anything another Trivium product could use starts in `../trivium-marvels` as a marvel, and a
   published marvel is reused before anything is written here. Only recruitment itself is built in this repository.
   Pull shared modules, never copy them; a fix to IAM or a marvel is made there and republished
   ([0015](docs/decisions/0015-marvels-first.md)).
8. **No new dependency without asking the owner first**, in either half.
9. **No credit to an AI tool** in a commit, pull request or comment: no `Co-Authored-By`, no "generated with". The
   commit hook and CI refuse it.
10. **Only invented people** in tests, fixtures, screenshots and seeds. Never real personal data, anywhere. Actions
    logs are public: never print personal data or a secret.

## Commands

| | |
|---|---|
| `./dev check` | Is this machine ready? Also turns on the commit-message hook |
| `./dev up` / `./dev down` | Everything running locally / stopped, ports proven free |
| `./dev verify` | Everything CI checks. Run before every pull request |
| `./dev contracts` | Rewrite `contracts/` from the code, then the frontend's API types |

The shared modules come from a private registry: Maven and pnpm read `PACKAGES_TOKEN`. `./dev` sets it from
`gh auth token` when it is unset. Never read, print or write a token.

This machine has 8 cores and little free memory: **one heavy job at a time** (a Maven build, `pnpm build`, or the
running app).

## Working agreement

- **Trunk-based.** Short branches off `main`, named `INJ-<n>-<slug>`, merged by squash once `ci-pass` is green. No
  long-lived branches. A pull request is small enough to read in one sitting.
- **Commits:** `type(scope): what changed` (feat, fix, docs, refactor, test, build, ci, chore, perf, revert), and
  `Refs: INJ-<n>` when there is an issue. Stage explicit paths, never `git add -A` or `git add .`.
- **Docs describe the system as it is** and change in the same pull request as the code they describe.
- **Architectural changes ask first:** a new module or marvel, a migration that changes existing rows, a change to a published
  `api`/`spi`/`event` package, a new permission, anything touching money or the disclosure rule. Run the
  `boundary-reviewer` agent on them before the pull request.
- **Skills:** `/propose-design` (before any UI work), `/new-module`, `/migration`, `/api-change`, `/pre-pr`.

## Definition of done

- `./dev verify` is green on this machine, and `ci-pass` is green on the pull request.
- Tests prove the behaviour, including the refusal paths; the boundary rules still hold.
- Contracts regenerated if a route changed; catalogs carry both languages for any new words.
- Docs updated in the same pull request; the YouTrack issue says what was done.
