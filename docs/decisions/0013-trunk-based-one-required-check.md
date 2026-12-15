# 0013. Trunk-based work, with one required check

Status: Accepted, 2026-12-15

## Context

One developer, helped by Claude, ships many small changes. `main` must always work, and nothing may merge while a
check is red. There is no second person to approve a pull request.

## Decision

- **`main` is the trunk.** Branches are named `INJ-<n>-<slug>` and live for hours. Unfinished work hides behind a
  setting, never on a long branch.
- **One CI workflow** runs jobs in parallel, chosen by the paths a change touches, and reports **one required check,
  `ci-pass`**. It passes only when every job passed or was rightly skipped. Target: under 10 minutes.
- **A ruleset on `main`:** a pull request is required, with no approval while the team is one developer; `ci-pass` must
  be green; the branch must be up to date; squash merges only; no force push and no deletion.
- **Auto-merge** merges a pull request once `ci-pass` is green. Claude's review runs before the pull request opens.
- **Actions are pinned by commit SHA,** the CI token is read-only, and a draft pull request runs nothing.

## Consequences

Good:

- `main` stays deployable, and every change is small enough to review.
- One required check means adding a job never means changing the branch rules.

Bad:

- No human second opinion on a merge until the team grows; the tests and the automated reviews carry that weight.
- A slow CI would slow everything, so its time is watched.
