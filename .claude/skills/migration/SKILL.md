---
name: migration
description: Write a Flyway migration for injeraye safely — numbering, the owning module's schema, grants to the app role, row security and write-once tables — and prove it on a fresh database. Use for every schema change. Migrations are architectural; changing existing rows needs the owner's agreement.
argument-hint: [what changes, e.g. create candidates schema]
---

# A migration

1. **Ask first** if it changes or deletes existing rows, drops a column, or touches money, consent or introductions.
2. **File**: `injeraye-backend/src/main/resources/db/migration/V<n>__<module>_<what>.sql`, `<n>` one above the
   highest. Never edit a migration that has been merged: write a new one.
3. **Schema**: only the owning module's schema. `create schema if not exists <module>;` in its first migration.
4. **Grants**: the application connects as `${app_role}`, not the owner. Grant it exactly what it needs:
   `grant usage on schema <module> to ${app_role};` and `select, insert` (plus `update`/`delete` only where the table
   is not write-once) on each table.
5. **Write-once tables** (introductions, consent, evidence, accepted terms, outcomes, frozen fees): grant no `update`
   or `delete`, and add a trigger that refuses them, so even a mistake in code cannot change a fact.
6. **Employer rows** carry the organisation id, with row-level security once `trivium-tenancy` arrives.
7. **Prove it**: `./mvnw -B -ntp verify` boots on a fresh PostgreSQL 17 (`ApplicationBootsIT`); Hibernate's
   `validate` must pass. Run the `boundary-reviewer` agent before the pull request.
