# 0005. Shared modules from the private registry

Status: Accepted, 2026-12-15

## Context

The shared modules stay private, but this repository is public and its CI must build them in. Since 2026-11-30 the
company's shared modules are served from the GitHub Packages registry of `Gutu-Dagmawi/trivium-packages`. GitHub's
Maven registry cannot let another repository's built-in CI token read a package, so Maven needs a token of its own.
Downloads made with such a token count against the registry owner's monthly allowance.

## Decision

- **Maven** reads from `https://maven.pkg.github.com/Gutu-Dagmawi/trivium-packages`, releases only, refusing a file
  whose checksum does not match. The repository id is `trivium-packages`. The build carries its own settings
  (`injeraye-backend/.mvn/settings.xml`, read through `.mvn/maven.config`), which name the token only as the
  environment variable `PACKAGES_TOKEN`. One variable works the same on a laptop, in CI and in a cloud session, and no
  token is ever written to a file. On a laptop, `./dev` takes it from `gh auth token` when it is not set.
- **npm** reads `@gutu-dagmawi/trivium-i18n` from `npm.pkg.github.com`.
- **CI** reads Maven and npm with one secret, `PACKAGES_TOKEN`: a classic token that can only read packages. The
  run's own token would cost nothing in transfer, but GitHub refused it for this package, which a personal account
  owns, even with Actions access granted (15 Dec 2026).
- **CI caches the downloads,** so a package is fetched only when its version changes.
- **No workflow runs a fork's code with secrets.** Pull requests from forks get no secrets, and `pull_request_target`
  is never used.
- **Images are never published to a public registry,** because the backend image holds the private modules.

## Consequences

Good:

- The shared modules stay private while this repository is public.
- Outsiders can see which modules we use, but cannot download them, and cannot build the backend.

Bad:

- The registry and its token depend on one personal account. Moving the registry to an organization's home later
  would remove that risk.
- A cloud session or a new machine needs the token set up before the backend builds.
