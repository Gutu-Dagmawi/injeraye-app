# 0012. Hosting on AletCloud, along a cost path

Status: Accepted, 2026-12-15

## Context

Personal data must be stored on servers in Ethiopia (NF-08). Before going live, the service earns nothing, so hosting
should cost as little as possible while still allowing real testing.

## Decision

- **injeraye runs on AletCloud,** a cloud in Ethiopia, in a workspace of its own.
- **The cost grows with the service:**
  1. until Collect, nothing is hosted: development runs on a laptop and CI on GitHub;
  2. from Collect, a small virtual machine runs staging in containers behind a TLS proxy, with the free PostgreSQL
     plan and invented data only;
  3. at the pilot, the machine grows and production runs on it beside staging, with its own managed PostgreSQL with
     backups, a storage bucket for scans, and a nightly copy of the database in the bucket;
  4. after launch, each part grows when measurements say so.
- **Images are built in CI** and copied to the server; they are never published to a public registry.

## Consequences

Good:

- Data stays in Ethiopia from the first real record.
- Almost no cost until real work starts.

Bad:

- During the pilot, staging and production share one machine: a fault there stops both. Production still has its own
  database and bucket, never shared.
- The plans have little bandwidth, so pages must stay small.
