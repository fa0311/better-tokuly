#!/usr/bin/env bash
# Tests that merge-pr.sh looks for merged work a squash would undo, and for rules of main that the checks have not
# seen, before it waits for anything:
#   tools/agent/merge-pr-test.sh
# Everything happens in repositories of its own, with a `gh` stand-in on PATH: nothing is asked of GitHub.
set -euo pipefail
here=$(cd "$(dirname "$0")" && pwd)
T=$(mktemp -d); trap 'rm -rf "$T"' EXIT
export GIT_CONFIG_GLOBAL=/dev/null GIT_CONFIG_SYSTEM=/dev/null GIT_AUTHOR_NAME=t GIT_AUTHOR_EMAIL=t@example.com
export GIT_COMMITTER_NAME=t GIT_COMMITTER_EMAIL=t@example.com
failed=0
is() { # what, got, wanted
  if [ "$2" = "$3" ]; then echo "ok    $1"; else echo "FAIL  $1: got '$2', wanted '$3'"; failed=1; fi
}

git init -q --bare "$T/origin.git"
git init -q -b main "$T/repo"; cd "$T/repo"
git remote add origin "$T/origin.git"
mkdir -p tools/agent; cp "$here/merge-pr.sh" tools/agent/
put() { local f; for f in one two three four; do echo "$1" >"$f.txt"; done; }
put older; git add .; git commit -qm "older"
put merged; git commit -qam "the work of others"
git push -q origin main
# 1 carries four files as they were before that work; 2 changes the same files to something new.
git switch -qc bad; put older; echo mine >mine.txt; git add .; git commit -qm bad; git push -q origin bad:refs/pull/1/head
git switch -qc good main; put newer; git commit -qam good; git push -q origin good:refs/pull/2/head
git switch -q main

# A fork's pull request, so that its description is not read; its one check never ends.
mkdir "$T/bin"
cat >"$T/bin/gh" <<'GH'
#!/usr/bin/env bash
echo "$*" >>"$GH_CALLS"
case "$*" in
  *isCrossRepository*) echo "OPEN true MERGEABLE $GH_HEAD branch true" ;;
  *"--json title"*) echo "A title that says what changed" ;;
  *"--json author"*) echo false ;;
  *check-runs*) printf 'Lint\tin_progress\t-\thttps://example.com\n' ;;
  *actions/runs*) echo "${GH_RAN:-}" ;;
  "pr ready"*) ;;
  *) echo "gh stand-in: not expected: $*" >&2; exit 1 ;;
esac
GH
chmod +x "$T/bin/gh"
export PATH="$T/bin:$PATH" GH_CALLS="$T/calls" MERGE_WAIT_SECONDS=0
merge() { # branch, arguments…: what it said is in $T/said
  GH_HEAD=$(git rev-parse "$1"); export GH_HEAD; shift
  : >"$GH_CALLS"
  if tools/agent/merge-pr.sh "$@" >"$T/said" 2>&1; then echo merged; else echo refused; fi
}
asked() { grep -c -- "$1" "$GH_CALLS" || true; }
said() { grep -c -- "$1" "$T/said" || true; }

is "older content is refused" "$(merge bad 1)" refused
is "every file is named" "$(said '^  [a-z]*\.txt (as in ')" 4
is "the pull request's own file is not" "$(said 'mine\.txt')" 0
is "the checks were not looked at" "$(asked check-runs)" 0
is "it was not marked ready" "$(asked 'pr ready')" 0

is "new content goes on to the checks" "$(merge good 2; said 'checks still running'; asked check-runs)" "$(printf 'refused\n1\n1')"
is "so does a revert on purpose" "$(merge bad 1 --allow-revert; said 'checks still running')" "$(printf 'refused\n1')"

GIT_COMMITTER_DATE=2026-01-02T12:00:00Z; export GIT_COMMITTER_DATE
mkdir -p apps/web/lint; echo rule >apps/web/lint/no-x.grit; git add .; git commit -qm "a rule"; git push -q origin main
GIT_COMMITTER_DATE=2026-01-03T12:00:00Z; mkdir -p tools/ci; echo list | tee tools/ci/client-copies.json tools/ci/client-calls.json >apps/web/page.txt; git add .; git commit -qm "a page, and lists"; git push -q origin main
GH_RAN=2026-01-02T11:59:59Z; export GH_RAN
is "checks from before a rule of main are refused" "$(merge good 2; said 'before .* (a rule), .*: rebase'; asked check-runs)" "$(printf 'refused\n1\n0')"
GH_RAN=2026-01-02T12:00:01Z
is "checks from after it count, whatever else main got since" "$(merge good 2; said 'checks still running'; said rebase)" "$(printf 'refused\n1\n0')"
exit "$failed"
