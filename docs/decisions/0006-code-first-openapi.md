# 0006. Code-first OpenAPI contracts

Status: Accepted, 2026-12-15

## Context

The frontend must call the backend with the right shapes, and a change to an API must never break a screen unseen. One
developer builds both sides, so the way to keep them aligned must cost little.

## Decision

- **The backend's code is the source of truth.** springdoc generates one OpenAPI file per entrance, into
  `contracts/<entrance>.json`.
- **The files are committed.** `ContractSnapshotIT` fails when the generated contract and the committed file differ,
  so every change to an API shows up as a diff in the pull request, where it is reviewed.
- **The frontend's types are generated** from those files with `openapi-typescript`, and called through
  `openapi-fetch`. The generated types are committed, and CI checks they are fresh.

## Consequences

Good:

- One source of truth, and no hand-typed client to drift.
- A breaking change is visible before it merges.

Bad:

- The contract's quality depends on the code's annotations and types. A careless change to a record changes the API.
- API design is discussed in code and in the contract's diff, not in a spec written first. The company's other
  product, DocuMed, writes its specs first and types its clients by hand; we chose the lighter path for one developer.
