# 0014. Project tracking in YouTrack, not in the repository

Status: Accepted, 2026-12-15

## Context

A sister product kept its roadmap, board and progress logs in its code repository. Every change then had to touch
them, they conflicted between branches, and they drifted from the truth. The work here is iterative, with no scrum
ceremonies.

## Decision

- **All tracking lives in YouTrack, project INJ:** features, tasks, bugs, design proposals and the business tasks the
  software waits on. There are no sprints and no estimates.
- **Slices are parent issues:** Ground, Collect, Shortlist, Hire, Bill, then the automations after the pilot.
- **The repository holds no roadmap, board, status table or progress log.** Documents here describe the system as it
  is, and why.
- **Branches and commits name their issue** (`INJ-<n>-<slug>`, `Refs: INJ-<n>`), and YouTrack's GitHub integration
  links them back.

## Consequences

Good:

- A pull request changes code and the documents that describe it, nothing else.
- Status has one home, and plans can change without a commit.

Bad:

- Status is not visible from the code alone; it needs YouTrack.
- The link between work and code depends on naming branches and commits well.
