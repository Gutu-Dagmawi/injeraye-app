# 0007. JSON:API, through trivium-api

Status: Accepted, 2026-12-15

## Context

Every API needs one shape for documents, errors and paging. The company has a standard for this in `trivium-api`,
which its other products use.

## Decision

- **Documents, errors and paging follow JSON:API**, through `trivium-api` and its error bases. Spring's own RFC 9457
  problem details are switched off (`spring.mvc.problem-details.enabled=false`).
- **Every error has a stable code** a screen can read, and a message that never reveals internals.
- **IAM's own routes keep IAM's error format,** because IAM's handler answers them first.

## Consequences

Good:

- The same shapes as the company's other products: one way to read an error, everywhere.
- Error handling is written once, in a shared module.

Bad:

- JSON:API documents are more verbose than plain JSON, and the frontend unwraps them.
- Two error formats meet the frontend: JSON:API from injeraye's routes, and IAM's on its sign-in routes.
