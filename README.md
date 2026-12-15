# injeraye

injeraye is the software behind a managed recruitment service for hospitality, tourism and events in Ethiopia. The
Company curates vacancies from verified employers, screens the people who apply, and shows each employer a short list
of candidates; the employer hires directly and pays a fee per hire, and jobseekers never pay. The software keeps the
record of every step, in Amharic and English: who applied, what was checked, who was introduced to whom, and who was
hired.

`injeraye` is a code name. The brand name is not decided yet.

## Start here

| Read | To learn |
|---|---|
| [docs/requirements.md](docs/requirements.md) | Who uses the Platform, how the service runs, and what it must do |
| [docs/architecture.md](docs/architecture.md) | How it is built, and the rules that keep it that way |
| [docs/decisions/](docs/decisions/README.md) | Why it is built that way: one short record per decision |
| [CONTRIBUTING.md](CONTRIBUTING.md) | How we work: trunk, commits, pull requests, Definition of Done |
| [SECURITY.md](SECURITY.md) | How to report a security problem, and what never goes in this repository |

## The stack

| Part | Technology |
|---|---|
| Backend | Java 25, Spring Boot 4.1, Spring Modulith, PostgreSQL 17, Flyway, in `injeraye-backend/` |
| Frontend | Next.js 16, React 19, TypeScript 6, React Aria Components, pnpm 10, in `injeraye-frontend/` |
| API contracts | OpenAPI, one file per entrance, generated from the backend and committed, in `contracts/` |
| Shared modules | IAM (sign-in and permissions) and the company's Trivium-Marvels modules, from a private registry |
| Languages | Amharic and English everywhere, through `trivium-i18n` |

## Running it

You need:

- Java 25;
- Node 24, with pnpm 10 (`corepack enable`);
- Docker, for PostgreSQL, the mail catcher and the integration tests;
- Python 3.11 or later, for the repository's own checks;
- a GitHub token that can read packages, in the environment variable `PACKAGES_TOKEN`. The shared modules come from
  a private registry, and both Maven and pnpm read this one variable. When it is not set, `./dev` uses your GitHub
  CLI login (`gh auth token`). To run `./mvnw` or `pnpm` yourself, export it first:

```bash
export PACKAGES_TOKEN="$(gh auth token)"
```

Then, from the repository root:

```bash
./dev check    # is everything this machine needs here?
./dev up       # PostgreSQL and mail in Docker, then the backend (:8090) and the frontend (:3090)
./dev verify   # is my change right? The same checks CI runs
./dev down     # stop it all, and prove the ports are free
./dev contracts  # after changing a route: rewrite contracts/ and the frontend's API types
```

PostgreSQL listens on `:5490`, so injeraye can run beside the company's other products. Every email the backend sends
locally lands in Mailpit, at <http://localhost:8095>.

The first start makes the first administrator, `admin@injeraye.localhost`, and emails them a code to choose a password:
open Mailpit, then the sign-in page's "Forgot your password?". Every member of staff then sets up an authenticator app.

## Licence

**Proprietary.** The source is visible, but that grants no licence of any kind. Copyright (c) 2026 Trivium Technical
Marvels. All rights reserved. See [LICENSE](LICENSE).
