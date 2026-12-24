#!/usr/bin/env bash
# Merges a pull request the way this project does (docs/agents/process.md): marks it ready,
# squash-merges the exact head that was reviewed, and only then deletes its branch (not a fork's:
# that branch is not in this repository).
#   merge-pr.sh <pr> [--sha <reviewed head>] [--merge] [--allow-revert]
#     --sha    the head the review looked at: refuses when the PR has moved past it (a commit pushed
#              during the review is not merged unseen)
#     --merge  a merge commit (for fix PRs into a feature branch)
#     --allow-revert  the PR means to put files back to an older content of main
# Fails without touching anything when the PR conflicts, moved since it was read, has a check that
# failed, or leaves a section of the description's template empty (what was checked, which libraries
# and standards were looked at, how the rules were kept: docs/agents/rules.md#rules-are-kept); checks
# still running are not waited for.
set -euo pipefail
pr=$1; shift; method=squash; reviewed=; allow_revert=
while [ $# -gt 0 ]; do
  case "$1" in
    --merge) method=merge ;;
    --allow-revert) allow_revert=1 ;;
    --sha) reviewed=${2:-}; [ -n "$reviewed" ] || { echo "--sha needs the head you reviewed" >&2; exit 2; }; shift ;;
    *) echo "unknown option $1" >&2; exit 2 ;;
  esac
  shift
done
# A commit hash, at least as long as `git log --oneline` prints it: a shorter prefix could match a
# new head by chance.
if [ -n "$reviewed" ]; then
  reviewed=$(tr A-F a-f <<<"$reviewed")
  [[ $reviewed =~ ^[0-9a-f]{7,40}$ ]] || { echo "--sha: give the head you reviewed (7-40 hex characters)" >&2; exit 2; }
fi
repo=fa0311/better-tokuly
read -r state draft mergeable head branch fork < <(gh pr view "$pr" --repo "$repo" \
  --json state,isDraft,mergeable,headRefOid,headRefName,isCrossRepository \
  --jq '"\(.state) \(.isDraft) \(.mergeable) \(.headRefOid) \(.headRefName) \(.isCrossRepository)"')
[ "$state" = OPEN ] || { echo "#$pr is $state" >&2; exit 1; }
if [ -n "$reviewed" ] && [ "${head#"$reviewed"}" = "$head" ]; then
  echo "#$pr moved to ${head:0:8} since the review of ${reviewed:0:8}: look at the new commits first; nothing was changed" >&2
  exit 1
fi
# The description says how the rules were kept; one that does not is not merged. Outside people's and
# bots' pull requests are read by a maintainer instead (CONTRIBUTING.md).
here=$(dirname "$(readlink -f "$0")")
if [ "$fork" != true ] && [ "$(gh pr view "$pr" --repo "$repo" --json author --jq .author.is_bot)" != true ]; then
  gh pr view "$pr" --repo "$repo" --json body --jq .body | "$here/../ci/pr-body.sh" >&2 || {
    echo "#$pr: fill them in (gh pr edit $pr --body-file …) with what is true, then merge; nothing was changed" >&2; exit 1; }
fi
[ "$draft" = true ] && gh pr ready "$pr" --repo "$repo" >/dev/null
for _ in 1 2 3 4 5; do   # GitHub computes mergeability lazily
  [ "$mergeable" != UNKNOWN ] && break
  sleep 3; mergeable=$(gh pr view "$pr" --repo "$repo" --json mergeable --jq .mergeable)
done
[ "$mergeable" = MERGEABLE ] || { echo "#$pr is $mergeable: rebase it first; nothing was changed" >&2; exit 1; }
failed=$(gh api --paginate "repos/$repo/commits/$head/check-runs?per_page=100" \
  --jq '.check_runs[] | select(.conclusion == "failure" or .conclusion == "timed_out") | "  \(.name): \(.html_url)"')
[ -z "$failed" ] || { printf '#%s has checks that failed; nothing was changed\n%s\n' "$pr" "$failed" >&2; exit 1; }
# A branch rebased badly carries other people's files at an older content, and the squash undoes
# their work on main (a backend change once took the app's navigation back this way). Files this PR
# changes to exactly what main had before are counted; three or more refuse the merge.
top=$(git -C "$(dirname "$(readlink -f "$0")")" rev-parse --show-toplevel)
if [ -z "$allow_revert" ] && git -C "$top" fetch -q origin main "refs/pull/$pr/head" 2>/dev/null; then
  base=$(git -C "$top" merge-base origin/main "$head")
  back=()
  while IFS= read -r f; do
    new=$(git -C "$top" rev-parse -q --verify "$head:$f" 2>/dev/null) || continue
    for c in $(git -C "$top" log -n 12 --format=%H "$base" -- "$f" | tail -n +2); do
      if [ "$(git -C "$top" rev-parse -q --verify "$c:$f" 2>/dev/null)" = "$new" ]; then back+=("$f (as in ${c:0:8})"); break; fi
    done
  done < <(git -C "$top" diff --name-only --diff-filter=AM "$base" "$head" | head -400)
  if [ "${#back[@]}" -ge 3 ]; then
    echo "#$pr puts ${#back[@]} files back to an older content of main: a bad rebase undoes merged work. Nothing was changed." >&2
    printf '  %s\n' "${back[@]:0:15}" >&2
    echo "Rebase so that only your change remains, or pass --allow-revert when the PR is a revert on purpose." >&2
    exit 1
  fi
fi
# Two pull requests that each took the next free migration number collide only on main.
if git -C "$top" fetch -q origin main "refs/pull/$pr/head" 2>/dev/null; then
  "$top/tools/ci/migration-numbers.sh" origin/main "$head" >/dev/null || { echo "nothing was changed" >&2; exit 1; }
fi
# Nor do two that each raised the API's version by the one step their own change needed.
if [ -n "$(git -C "$top" diff --name-only "origin/main...$head" -- proto)" ]; then
  merged=$(git -C "$top" merge-tree --write-tree origin/main "$head")
  (cd "$top" && tools/ci/api-version.py origin/main "$merged") || { echo "nothing was changed" >&2; exit 1; }
fi
gh api -X PUT "repos/$repo/pulls/$pr/merge" -f merge_method="$method" -f sha="$head" --jq .message
# A fork's branch lives in the fork: a branch of the same name here is someone else's, with its own
# stacked PRs. Nothing more to do for it.
if [ "$fork" = true ]; then
  "$(dirname "$(readlink -f "$0")")/pull-main.sh" 2>/dev/null || true
  echo "merged #$pr ($head), from a fork: its branch is the fork's to delete"
  exit 0
fi
# Only after a successful merge: stacked PRs move onto main first (GitHub closes a PR whose base
# branch is deleted), then the branch is not needed any more.
for child in $(gh pr list --repo "$repo" --base "$branch" --json number --jq '.[].number'); do
  gh api -X PATCH "repos/$repo/pulls/$child" -f base=main --jq '"#\(.number) now targets \(.base.ref)"'
done
gh api -X DELETE "repos/$repo/git/refs/heads/$branch" >/dev/null 2>&1 || true
"$(dirname "$(readlink -f "$0")")/pull-main.sh" 2>/dev/null || true
echo "merged #$pr ($head) and deleted $branch"
