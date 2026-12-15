# 0002. A modular monolith

Status: Accepted, 2026-12-15

## Context

One developer builds injeraye, for a pilot with a few employers, on one small server in Ethiopia. The service will grow:
Phase 2 adds assessments and a verified pool. The code must stay easy to change as it grows, without the running costs
of many services.

## Decision

injeraye's backend is **one deployable program with one database**, cut into modules with walls the build enforces.

- A module is a package with one job and its own data, in its own database schema.
- A module publishes only `api`, `spi` and `event` packages. Everything else is private to it.
- Modules hear each other through events, kept in the database by Spring Modulith's event publication registry until
  each listener has handled them.
- `ModularityTest` (Spring Modulith) and `ArchitectureRulesTest` (ArchUnit) fail the build on a wall broken.
- Each audience has its own entrance module, and entrances never call each other.

## Consequences

Good:

- One thing to build, test, deploy and watch.
- Calls between modules are plain method calls in one transaction where needed.
- The walls keep the option to move a module out later, if one ever needs to scale or ship alone.

Bad:

- Everything is deployed together, and a fault can take the whole program down.
- The walls only hold because tests hold them. A test that is switched off lets the code tangle.

Considered and set aside: separate services from the start. They add networks, deployments and data copies a single
developer cannot afford, for a benefit not needed yet.
