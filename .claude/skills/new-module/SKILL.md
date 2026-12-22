---
name: new-module
description: Create a new backend domain module the way every injeraye module is built — its package, its published api/spi/event packages, its schema and migration, its tests — after the owner agreed to it. Use when a slice needs a module that does not exist yet.
argument-hint: [module name, e.g. candidates]
---

# A new domain module

A new module is architectural: **confirm with the owner first** that it should exist, what it holds and what it
publishes (`docs/architecture.md` §3.2 lists the planned ones).

**First ask whether it is a marvel** (decision 0015). If a published marvel already does it, pull that instead. If
another Trivium product could use it, it is born in `../trivium-marvels`, not here: stop and tell the owner. Only
recruitment itself becomes an injeraye module.

1. **Package** `org.trivium.injeraye.<module>`, with a `package-info.java` carrying
   `@ApplicationModule(displayName = "...")` and a paragraph: its one job, what it owns, who may use it.
2. **Published packages**, each with `package-info.java` carrying `@NamedInterface("<name>")`:
   - `api`: what other modules may ask it (interfaces and plain records; no entities).
   - `spi`: what it needs from its host, implemented in `config`.
   - `event`: the facts it announces (records, past tense: `ApplicationReceived`).
   Everything else (entities, repositories, services) stays in `internal` and is package-private where possible.
3. **Data**: its own schema, named as the module. The first migration through `/migration`. Write-once tables are
   declared append-only, so the database refuses an update or a delete.
4. **Commands**: each business step is one method on an `api` interface, idempotent, taking who acted (a person or an
   automation). Never trust an organisation id from a request: it comes from the session.
5. **Tests**: unit tests for the rules; an integration test with `@BootedApplication` only where the database matters.
   `ModularityTest` and `ArchitectureRulesTest` must stay green without exceptions added.
6. **Docs**: update `docs/architecture.md` §3.2 (planned → present) in the same pull request.
