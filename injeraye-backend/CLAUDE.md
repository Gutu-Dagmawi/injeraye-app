# injeraye backend

Java 25 · Spring Boot 4.1 · Spring Modulith · PostgreSQL 17 · Flyway · IAM 5.8 and the Trivium shared modules
(`trivium-api`, `-foundation`, `-blocks`, `-i18n`, `-audit`, `-tenancy`). The rules that are costly to miss; the whole
picture is [docs/architecture.md](../docs/architecture.md).

## Layout

Everything is under `org.trivium.injeraye`. Each top-level package is a Spring Modulith module.

| Package | Kind | Rule |
|---|---|---|
| `config` | wiring | The **only** place IAM's types appear. Spring configuration, the `Clock`, IAM's roles, permissions and emails, the first-administrator seed |
| `shared` | kernel | Plain values every module may use (`Callers`, `Automation`, `StaffRole`, `Permissions`). Depends on no module |
| `office`, `employer`, `jobseeker`, `publicsite` | entrance | One audience's routes, under `/api/<audience>/**`. Never depend on each other |
| domain modules | domain | Publish only `api`, `spi`, `event` sub-packages; the rest is private. Use `/new-module` |

## Rules held by tests

- `ModularityTest`: module walls (Spring Modulith). `ArchitectureRulesTest`: IAM only in `config`; time only from the
  injected `Clock`; no `@ControllerAdvice`; `@RestController` only in an entrance; entrances never use each other.
- `ContractSnapshotIT`: `contracts/<group>.json` equals what the code describes. Changed a route? `./dev contracts`.
- Spotless (palantir-java-format) and Error Prone with NullAway: `@Nullable` from JSpecify, everything else non-null.
- JaCoCo: at least 70% of lines covered, unit and integration tests together.

## Habits

- **Time:** inject `Clock` (Africa/Addis_Ababa). Never `now()` without it. The JVM runs in UTC and refuses otherwise.
- **The activity log:** every business step records itself inside its `@Transactional`, by the `Caller` it checked or
  an `Automation`: `trail.record(VERB).by(actor).on(type, id).commit()`. A read of personal details adds `asRead()`
  and ends with `commitOrRefuse()`. A record carries ids and codes only, never a personal detail. Verbs are a module's
  own enum implementing `AuditAction`. `config` answers the ledger's questions (`AuditConfig`).
- **Row security:** an employer's rows carry its id, and PostgreSQL shows them only to a thread bound to it or to the
  root. An office request runs on the root (`StaffTenants`); an unbound thread reads nothing. A test binds the root
  (`TenantContext.runAsRoot`) before its transaction opens.
- **Errors:** JSON:API documents through `trivium-api`; IAM's routes keep IAM's format.
- **Permissions:** every route checks one with `@PreAuthorize`; a new permission is declared in `config` and asked
  about first.
- **Words** a person reads come from `src/main/resources/messages/<bundle>/{en,am}.json`. An Amharic entry carries
  `source`, the first 8 hex digits of the SHA-256 of the English message; `scripts/check_repo.py` refuses a stale one.
- **Migrations** go in `src/main/resources/db/migration`, one module's schema each; they are architectural. Use
  `/migration`. They run as the owner role; the application's role has no `BYPASSRLS`.
- **Tests that boot the application** carry `@BootedApplication` and implement `TestDatabase`: one PostgreSQL
  container and one Spring context for all of them. Everything else is a plain unit test.

## Commands

| | |
|---|---|
| `./mvnw -B -ntp spotless:apply` | Format |
| `./mvnw -B -ntp test` | Unit tests |
| `./mvnw -B -ntp verify` | Everything: format check, compile checks, unit and integration tests, coverage |
| `./mvnw -B -ntp spring-boot:run -Dspring-boot.run.profiles=dev` | Run against `compose.yaml` (or `./dev up`) |

Each needs `PACKAGES_TOKEN` in the environment (`export PACKAGES_TOKEN="$(gh auth token)"`).
