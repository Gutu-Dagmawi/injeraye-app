#!/usr/bin/env bash
# At the start of a session: the branch, whether it is level with origin, and its open pull request with its checks.
# Each network call is bounded and falls silent on failure: a slow start is worse than a missing line.
#
# In a cloud session (CLAUDE_CODE_REMOTE=true) PACKAGES_TOKEN is set by the environment, and the build's own settings
# read it (injeraye-backend/.mvn/settings.xml, injeraye-frontend/.npmrc), so nothing is written to disk here.
set -uo pipefail
cat >/dev/null 2>&1 || true

cd "${CLAUDE_PROJECT_DIR:-.}" || exit 0
bounded() { if command -v timeout >/dev/null; then timeout "$@"; else shift; "$@"; fi; }

branch="$(git symbolic-ref --short HEAD 2>/dev/null || git rev-parse --short HEAD 2>/dev/null || echo '?')"
echo "Branch: $branch"
if bounded 5 git fetch -q origin "$branch" 2>/dev/null; then
  ahead_behind="$(git rev-list --left-right --count "HEAD...origin/$branch" 2>/dev/null || true)"
  [[ -n "$ahead_behind" ]] && echo "Ahead/behind origin: ${ahead_behind/$'\t'//}"
fi
dirty="$(git status --porcelain 2>/dev/null | wc -l | tr -d ' ')"
[[ "$dirty" != "0" ]] && echo "Uncommitted changes: $dirty file(s)"
if command -v gh >/dev/null && [[ "$branch" != "main" ]]; then
  pr="$(bounded 8 gh pr view --json number,title,state,statusCheckRollup \
    --jq '"PR #\(.number) (\(.state)): \(.title); checks: \([.statusCheckRollup[]?.conclusion // "PENDING"] | group_by(.) | map("\(.[0]) \(length)") | join(", "))"' 2>/dev/null || true)"
  [[ -n "$pr" ]] && echo "$pr"
fi
if [[ "${CLAUDE_CODE_REMOTE:-}" == "true" && -z "${PACKAGES_TOKEN:-}" ]]; then
  echo "PACKAGES_TOKEN is not set: Maven and pnpm cannot read the shared modules. Ask the owner to add it."
fi
exit 0
