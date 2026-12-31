#!/usr/bin/env bash
# Merges a pull request the way this project does (docs/agents/process.md): marks it ready,
# squash-merges the exact head that was reviewed, and only then deletes its branch (not a fork's:
# that branch is not in this repository).
#   merge-pr.sh <pr> [--sha <reviewed head>] [--merge] [--allow-revert]
#     --sha    the head the review looked at: refuses when the PR has moved past it (a commit pushed
#              during the review is not merged unseen)
#     --merge  a merge commit (for fix PRs into a feature branch)
#     --allow-revert  the PR means to put files back to an older content of main
# The squash commit is named after the pull request. GitHub names it after the commit when there is
# only one, and "x" came to main that way.
# Fails without touching anything when the PR puts files back to an older content of main (looked at
# first, before anything is waited for; tools/agent/merge-pr-test.sh), conflicts, moved since it was read, has a check that
# failed, has a title that says nothing (under 15 characters, or one word), or leaves a section of the
# description's template empty (what was checked, which libraries and standards were looked at, how the
# rules were kept: docs/agents/rules.md#rules-are-kept). The quick checks of the head are waited for
# (MERGE_WAIT_SECONDS, 1500 by default): a merge while they run cancels them, and what they would have
# found lands on main for everybody. Checks that ran before main's last change to what they check with (a lint
# rule, Biome's settings, tools/ci) say nothing about it: the PR is rebased, and they run again.
# One that touches backend/ or proto/ is compiled here before it is merged, tests included, as merged into main
# (backend-compiles.sh): it needs a machine with Rust. No other pull request compiles anything.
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
here=$(dirname "$(readlink -f "$0")")
top=$(git -C "$here" rev-parse --show-toplevel)
# Before anything is waited for: a branch rebased badly carries other people's files at an older content,
# and the squash undoes their work on main (a backend change once took the app's navigation back this way).
# Files this PR changes to exactly what main had before are counted; three or more refuse the merge.
if [ -z "$allow_revert" ]; then
  git -C "$top" fetch -q origin main "refs/pull/$pr/head" 2>/dev/null || { echo "#$pr: cannot fetch it to see whether it undoes merged work; nothing was changed" >&2; exit 1; }
  base=$(git -C "$top" merge-base origin/main "$head") || { echo "#$pr: no common commit of main and ${head:0:8}; nothing was changed" >&2; exit 1; }
  back=()
  while IFS= read -r f; do
    new=$(git -C "$top" rev-parse -q --verify "$head:$f" 2>/dev/null) || continue
    for c in $(git -C "$top" log -n 12 --format=%H "$base" -- "$f" | tail -n +2); do
      if [ "$(git -C "$top" rev-parse -q --verify "$c:$f" 2>/dev/null)" = "$new" ]; then back+=("$f (as in ${c:0:8})"); break; fi
    done
  done < <(git -C "$top" diff --name-only --diff-filter=AM "$base" "$head" | head -400)
  if [ "${#back[@]}" -ge 3 ]; then
    echo "#$pr puts ${#back[@]} files back to an older content of main: a bad rebase undoes merged work. Nothing was changed." >&2
    printf '  %s\n' "${back[@]}" >&2
    echo "Rebase so that only your change remains, or pass --allow-revert when the PR is a revert on purpose." >&2
    exit 1
  fi
fi
title=$(gh pr view "$pr" --repo "$repo" --json title --jq .title)
if [ "${#title}" -lt 15 ] || [[ $title != *" "* ]]; then
  echo "#$pr is titled \"$title\", and main keeps that as the commit's title: give it one that says what changed (gh pr edit $pr --title …); nothing was changed" >&2
  exit 1
fi
# The description says how the rules were kept; one that does not is not merged. Outside people's and
# bots' pull requests are read by a maintainer instead (CONTRIBUTING.md).
if [ "$fork" != true ] && [ "$(gh pr view "$pr" --repo "$repo" --json author --jq .author.is_bot)" != true ]; then
  gh pr view "$pr" --repo "$repo" --json body --jq .body | "$here/../ci/pr-body.sh" >&2 || {
    echo "#$pr: fill them in (gh pr edit $pr --body-file …) with what is true, then merge; nothing was changed" >&2; exit 1; }
fi
# What the diff newly stops anybody from doing is named in the description, each with what asked for it
# (tools/ci/added-refusals.sh): a refusal that nobody asked for is not merged on a reader's or an author's judgment.
if [ "$fork" != true ]; then
  git -C "$here" fetch -q origin main "pull/$pr/head" 2>/dev/null || { echo "#$pr: cannot fetch it to read its diff; nothing was changed" >&2; exit 1; }
  stops=$(gh pr view "$pr" --repo "$repo" --json body --jq .body | sed 's/\r$//' | awk '/^## / { on = ($0 == "## What this stops anyone from doing"); next } on')
  unnamed=$( (cd "$here" && "$here/../ci/added-refusals.sh" origin/main FETCH_HEAD) | while read -r kind what; do
    name=${what##* }; name=${name##*/}
    grep -qF -- "$name" <<<"$stops" || echo "  $kind $what"
  done)
  if [ -n "$unnamed" ]; then
    printf '#%s adds these, and "What this stops anyone from doing" does not name them:\n%s\n' "$pr" "$unnamed" >&2
    echo "name each with what asked for it (the issue, docs/product.md, an owner decision), or say why it stops nobody; nothing was changed" >&2
    exit 1
  fi
fi
[ "$draft" = true ] && gh pr ready "$pr" --repo "$repo" >/dev/null
for _ in 1 2 3 4 5; do   # GitHub computes mergeability lazily
  [ "$mergeable" != UNKNOWN ] && break
  sleep 3; mergeable=$(gh pr view "$pr" --repo "$repo" --json mergeable --jq .mergeable)
done
[ "$mergeable" = MERGEABLE ] || { echo "#$pr is $mergeable: rebase it first; nothing was changed" >&2; exit 1; }
# The checks run on the PR as merged into the main of the moment it was pushed. A lint rule that came to main since has
# not seen the PR's files, and the two together turn main red. A run that is started again keeps its old main,
# and its `created_at`.
rules_moved() {
  local last ran rules=(':(glob)apps/*/lint/**' ':(glob)biome.json*' tools/ci
    ':!tools/ci/client-copies.json' ':!tools/ci/client-calls.json') # lists of exceptions, not rules
  git -C "$top" fetch -q origin main || { echo "#$pr: cannot fetch main to see whether its rules changed; nothing was changed" >&2; return 0; }
  last=$(TZ=UTC git -C "$top" log -1 --date=format-local:%Y-%m-%dT%H:%M:%SZ --format=%cd origin/main -- "${rules[@]}")
  ran=$(gh api "repos/$repo/actions/runs?head_sha=$head&event=pull_request&per_page=100" \
    --jq '[.workflow_runs | group_by(.name)[] | map(.created_at) | max] | min // empty')
  [ -n "$ran" ] && [[ $ran < $last ]] || return 1
  echo "#$pr: its checks ran on a main from before $(git -C "$top" log -1 --format='%h (%s)' origin/main -- "${rules[@]}"), which changed what they check with: rebase; nothing was changed" >&2
}
if rules_moved; then exit 1; fi
# The quick checks of this head: wait until none is queued or running, and stop at the first that
# failed. One that was cancelled (a newer push, an earlier merge attempt) did not pass either: the
# head has no result for it. A head pushed a moment ago has no checks listed yet, so the first look
# is repeated for a minute before "none" is believed.
checks() {
  gh api --paginate "repos/$repo/commits/$head/check-runs?per_page=100" \
    --jq '.check_runs[] | [.name, .status, (.conclusion // "-"), .html_url] | @tsv'
}
# Of several runs of one check on the same head (a re-run), the last one listed counts.
latest() { awk -F'\t' '{ row[$1] = $0 } END { for (n in row) print row[n] }'; }
waited=0; limit=${MERGE_WAIT_SECONDS:-1500}; told=
while :; do
  runs=$(checks | latest)
  failed=$(awk -F'\t' '$3 == "failure" || $3 == "timed_out" { print "  " $1 ": " $4 }' <<<"$runs")
  [ -z "$failed" ] || { printf '#%s has checks that failed; nothing was changed\n%s\n' "$pr" "$failed" >&2; exit 1; }
  running=$(awk -F'\t' '$2 != "" && $2 != "completed" { print "  " $1 }' <<<"$runs")
  if [ -z "$running" ] && { [ -n "$runs" ] || [ "$waited" -ge 60 ]; }; then break; fi
  if [ "$waited" -ge "$limit" ]; then
    printf '#%s: checks still running after %s s; nothing was changed. Run this again when they ended.\n%s\n' "$pr" "$waited" "$running" >&2
    exit 1
  fi
  [ -n "$told" ] || { echo "#$pr: waiting for the quick checks of ${head:0:8}" >&2; told=1; }
  sleep 20; waited=$((waited + 20))
done
cancelled=$(awk -F'\t' '$3 == "cancelled" { print "  " $1 ": " $4 }' <<<"$runs")
[ -z "$cancelled" ] || { printf '#%s has checks that were cancelled and have no result; run them again (gh run rerun), then merge; nothing was changed\n%s\n' "$pr" "$cancelled" >&2; exit 1; }
if [ "$waited" -gt 0 ] && rules_moved; then exit 1; fi
# No quick check compiles the backend: a change of it is compiled here, with all its tests, as main will have it.
git -C "$top" fetch -q origin main "refs/pull/$pr/head" || { echo "#$pr: cannot fetch it to see whether it touches the backend; nothing was changed" >&2; exit 1; }
if [ -n "$(git -C "$top" diff --name-only "origin/main...$head" -- backend proto)" ]; then
  "$here/backend-compiles.sh" "$head" || { echo "#$pr: nothing was changed" >&2; exit 1; }
fi
# The head may have moved while this waited.
now=$(gh pr view "$pr" --repo "$repo" --json headRefOid,state --jq '"\(.state) \(.headRefOid)"')
[ "$now" = "OPEN $head" ] || { echo "#$pr changed while its checks ran ($now); nothing was changed" >&2; exit 1; }
# Two pull requests that each took the next free migration number collide only on main.
if git -C "$top" fetch -q origin main "refs/pull/$pr/head" 2>/dev/null; then
  "$top/tools/ci/migration-numbers.sh" origin/main "$head" >/dev/null || { echo "nothing was changed" >&2; exit 1; }
fi
# Nor do two that each raised the API's version by the one step their own change needed.
if [ -n "$(git -C "$top" diff --name-only "origin/main...$head" -- proto)" ]; then
  merged=$(git -C "$top" merge-tree --write-tree origin/main "$head")
  (cd "$top" && tools/ci/api-version.py origin/main "$merged") || { echo "nothing was changed" >&2; exit 1; }
fi
# Brings the main checkout up to date (from a worktree too), saying only what is wrong with it, and what of the shared
# servers waits.
pull_checkout() { "$here/pull-main.sh" 2>&1 >/dev/null | grep -E '^(pull-main: FAIL|not pulled: )' >&2 || true; }
named=()
[ "$method" = squash ] && named=(-f commit_title="$title (#$pr)")
gh api -X PUT "repos/$repo/pulls/$pr/merge" -f merge_method="$method" -f sha="$head" "${named[@]}" --jq .message
# A fork's branch lives in the fork: a branch of the same name here is someone else's, with its own
# stacked PRs. Nothing more to do for it.
if [ "$fork" = true ]; then
  pull_checkout
  echo "merged #$pr ($head), from a fork: its branch is the fork's to delete"
  exit 0
fi
# Only after a successful merge: stacked PRs move onto main first (GitHub closes a PR whose base
# branch is deleted), then the branch is not needed any more.
for child in $(gh pr list --repo "$repo" --base "$branch" --json number --jq '.[].number'); do
  gh api -X PATCH "repos/$repo/pulls/$child" -f base=main --jq '"#\(.number) now targets \(.base.ref)"'
done
gh api -X DELETE "repos/$repo/git/refs/heads/$branch" >/dev/null 2>&1 || true
pull_checkout
echo "merged #$pr ($head) and deleted $branch"
