---
name: api-change
description: Add or change an HTTP route in an injeraye entrance end to end — controller, permission, JSON:API shape, regenerated contract, frontend types — so the contract change is visible in the same pull request. Use whenever a route, request or response changes.
argument-hint: [route, e.g. GET /api/office/applications]
---

# A route changes

1. **Entrance**: the audience's package (`office`, `employer`, `jobseeker`, `publicsite`). A route under
   `/<audience>/...` (the context path adds `/api`). Never call another entrance.
2. **Permission**: `@PreAuthorize("hasAuthority('<PERMISSION>')")` on every route. A new permission is declared in
   `config` (`StaffPermissions`) and is architectural: ask first.
3. **What the audience may see**: the response is built from what the domain allows at this stage. For employers,
   the disclosure rule decides in the domain; the entrance never filters on its own.
4. **Shape**: JSON:API through `trivium-api` (`JsonApiResponse.single(...)`); errors as JSON:API with an `ERR_*` code.
   Words a person reads come from catalogs, not from the server's error text.
5. **Contract**: `./dev contracts` rewrites `contracts/<group>.json` and the frontend's types. A new audience needs a
   `GroupedOpenApi` in `config/ApiDocsConfig` and its name in `ContractSnapshotIT`.
6. **Tests**: the allowed call and the refused ones (no sign-in: 401; wrong permission: 403).
