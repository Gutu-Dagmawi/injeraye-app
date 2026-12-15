---
name: pre-pr
description: Take a finished change to a pull request — verify everything locally, review it, check the boundaries where needed, then open the pull request with auto-merge on green. Use when a piece of work is done and ready to merge.
---

# Before the pull request

1. **Branch** `INJ-<n>-<slug>` off an up-to-date `main`. Commits `type(scope): what` with `Refs: INJ-<n>`, explicit
   paths staged, no AI credit.
2. **Verify**: `./dev verify` (stop `./dev up` first: one heavy job at a time). Fix, never skip.
3. **Review**: run `/code-review` on the diff and fix what it finds.
4. **Boundaries**: if the change touches a migration, a published `api`/`spi`/`event` package, a permission, money,
   personal details or what an employer may see, run the `boundary-reviewer` agent and resolve every finding.
5. **Docs**: anything the change made untrue in `docs/` or a `CLAUDE.md` is fixed in this pull request.
6. **Open it**: ask the owner before the first push of the branch. `gh pr create` with a body of: what and why, how
   it was tested, and `Refs: INJ-<n>`. No AI credit. Then `gh pr merge --auto --squash`.
7. Watch `ci-pass`. A red check is fixed on the branch, never bypassed.
