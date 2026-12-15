# 0001. Java, Spring and the company's shared modules

Status: Accepted, 2026-12-15

## Context

The backend needs sign-in for three kinds of people, an activity log that cannot be changed, Amharic and English with
the Ethiopian calendar, Ethiopian phone numbers and tax numbers, and money handled exactly. The company already has
these as shared modules: IAM, and the Trivium-Marvels modules. They are written in Java on Spring Boot, and two other
products run on them.

## Decision

The backend is **Java 25 on Spring Boot 4.1, with Spring Modulith, PostgreSQL and Flyway**, at the versions the shared
modules are tested on. It takes IAM and the Trivium-Marvels modules as dependencies.

- IAM gives sign-in by password or by phone code (with Telegram built in), people in several businesses, invitations,
  an httpOnly session cookie and a second factor.
- `trivium-i18n` gives the two languages and the Ethiopian calendar and clock, on the server and in the browser.
- `trivium-foundation`, `trivium-blocks` and `trivium-api` give values, building blocks and the API standard.
- `trivium-audit`, `trivium-document` and `trivium-tax-figures` follow when their slices need them.

## Consequences

Good:

- The hardest generic parts are already built, reviewed and used in production.
- A fix in a shared module reaches every product.
- Spring Modulith can enforce module walls (decision 0002).

Bad:

- Java needs more memory than some stacks, which matters on small servers. About 0.5 to 1 GB is enough here.
- Two languages in one repository: Java for the backend, TypeScript for the frontend.
- A change to a shared module waits for its own release; we compose around it until then, and never copy it.

Considered and set aside: a TypeScript backend (it would rebuild IAM, the activity log and the language engine), and
Kotlin (no gain over Java for these modules).
