# How we work

One trunk, small changes, and a green check before anything merges. This page says how.

## Where work is tracked

**YouTrack, project INJ.** Every piece of work is an issue there: features, tasks, bugs, design proposals and the
business tasks the software waits on. Status, priorities and plans live in YouTrack and nowhere else. This repository
holds no roadmap, no board, no status table and no progress log.

## The trunk

- **`main` is the trunk.** It is always green and always deployable.
- **A branch lives hours, not days.** Name it after its issue: `INJ-<n>-<slug>`, for example `INJ-12-desk-registration`.
- **One change, one branch, one pull request.** A change too big for a day is split, and unfinished work is hidden
  behind a setting, never kept on a long branch.
- **Squash merge.** The pull request becomes one commit on `main`.
- **One required check: `ci-pass`.** It passes only when every CI job passed or was rightly skipped. Nothing merges
  while it is red.
- **Auto-merge.** Turn it on when you open the pull request; it merges itself once `ci-pass` is green.
- **Stage explicit paths.** Never `git add -A`.

## Commit messages

Conventional commits: `type(scope): what changed`, in the present tense, under 72 characters.

```text
feat(candidates): find an existing candidate by phone number before creating one

Refs: INJ-12
```

- Types: `feat`, `fix`, `refactor`, `test`, `docs`, `build`, `ci`, `chore`.
- The scope is the module or area: `candidates`, `office`, `frontend`, `ci`, and so on.
- `Refs: INJ-<n>` is optional, and links the commit to its issue in YouTrack.
- **No AI credit of any kind**, in a commit or a pull request: no `Co-Authored-By` line for a tool, no "generated
  with" footer, no session link, no AI as the author. The author is the engineer who owns the change. The commit hook
  and CI refuse it.

## Definition of Done

A change is done when, in the same pull request:

1. **Its tests exist, were watched failing first, and pass.** Use real PostgreSQL wherever a row, row security or a
   transaction is involved.
2. **Every document that describes the changed thing is updated.** Documents describe the system as it is.
3. **Every new text a person reads is in Amharic and in English**, in the message catalogs, never written in code.
4. **A UI change follows an accepted design proposal**, drawn from the current tokens. No screen is built before its
   design is chosen, and no new token appears without a proposal.
5. **`./dev verify` is green** on your machine, and `ci-pass` is green on the pull request.

## Dependencies

**Do not add a dependency without asking.** Every library is code we must keep safe and up to date. A new dependency,
or a version change of a shared module, is an architectural change: say why in the pull request.

## What never goes in this repository

This repository is public. Never commit real personal data, secrets or business documents. See
[SECURITY.md](SECURITY.md).
