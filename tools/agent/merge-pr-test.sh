#!/usr/bin/env bash
# Tests that merge-pr.sh looks for merged work a squash would undo, and for rules of main that the checks have not
# seen, before it waits for anything; and that a change of the backend is compiled before it is merged, and no other:
#   tools/agent/merge-pr-test.sh
# Everything happens in repositories of its own, with stand-ins of `gh` and `cargo` on PATH: nothing is asked of GitHub,
# and nothing is compiled.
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
mkdir -p tools/agent; cp "$here"/{merge-pr,backend-compiles,scratch}.sh tools/agent/
mkdir -p tools/agent/machine tools/dev tools/ci; cp "$here/machine/machine.sh" tools/agent/machine/
for stub in tools/dev/infra.sh tools/agent/pull-main.sh tools/ci/migration-numbers.sh; do echo '#!/usr/bin/env bash' >"$stub"; chmod +x "$stub"; done
echo 'echo export TOKULY_DATABASE_URL=postgres://nowhere/none' >>tools/dev/infra.sh
mkdir backend; echo base >backend/lib.rs; echo .dev >.gitignore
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
  *check-runs*) printf 'Lint\t%b\thttps://example.com\n' "${GH_CHECK:-in_progress\t-}" ;;
  *headRefOid,state*) echo "OPEN $GH_HEAD" ;;
  *"-X PUT"*) echo merged ;;
  *actions/runs*) echo "${GH_RAN:-}" ;;
  "pr ready"*) ;;
  *) echo "gh stand-in: not expected: $*" >&2; exit 1 ;;
esac
GH
# Compiles whatever does not say "broken".
cat >"$T/bin/cargo" <<'CARGO'
#!/usr/bin/env bash
[ -z "${NO_RUST:-}" ] || exit 1
[ "$1" != --version ] || exit 0
mkdir -p "$CARGO_TARGET_DIR"; cat lib.rs other.rs >>"$CARGO_SAW" 2>/dev/null
! grep -q broken lib.rs || { printf 'warning: w\n\nerror[E0063]: missing field\n --> lib.rs:1\n\nerror: another\n' >&2; exit 101; }
CARGO
chmod +x "$T/bin/gh" "$T/bin/cargo"
export PATH="$T/bin:$PATH" GH_CALLS="$T/calls" MERGE_WAIT_SECONDS=0 CARGO_SAW="$T/saw" TOKULY_DEV_HOME="$T/home"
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

# 3 and 4 change the backend, from before a file main got since; 5 does not touch it.
git switch -qc breaks main; echo broken >backend/lib.rs; git commit -qam breaks; git push -q origin breaks:refs/pull/3/head
git switch -qc builds main; echo fine >backend/lib.rs; git commit -qam builds; git push -q origin builds:refs/pull/4/head
git switch -qc page main; echo page >apps/web/page.txt; git commit -qam page; git push -q origin page:refs/pull/5/head
git switch -q main; echo of-main >backend/other.rs; git add .; git commit -qm "more of the backend"; git push -q origin main
GH_CHECK='completed\tsuccess'; export GH_CHECK
saw() { [ ! -f "$CARGO_SAW" ] || sort "$CARGO_SAW" | tr '\n' ' '; rm -f "$CARGO_SAW"; }
is "a backend that does not compile is refused" "$(merge breaks 3; asked '-X PUT')" "$(printf 'refused\n0')"
is "with the first error alone" "$(said 'missing field'; said 'another')" "$(printf '1\n0')"
saw >/dev/null
is "one that compiles is merged" "$(merge builds 4; asked '-X PUT')" "$(printf 'merged\n1')"
is "it was compiled as merged into main" "$(saw)" "fine of-main "
is "the first time is not known" "$(said 'not timed on this machine yet')" 1
is "nothing is left of it" "$(ls -d "$T"/home/target/* .dev/scratch/merged 2>/dev/null || true)" ""
is "the next one says how long it took" "$(merge builds 4 >/dev/null; said 'it took [0-9]* s last time')" 1
name=$(tools/agent/scratch.sh name); mkdir -p "$T/home/target/$name"; merge builds 4 >/dev/null
is "a build directory that was there stays" "$(ls "$T/home/target")" "$name"
saw >/dev/null
is "a page compiles nothing, with no Rust either" "$(NO_RUST=1 merge page 5; saw)" merged
is "without Rust a backend change is refused, naming who has it" "$(NO_RUST=1 merge builds 4; said 'Linux development box or a Mac'; asked '-X PUT')" "$(printf 'refused\n1\n0')"
echo DISKGUARD_THRESHOLD_GB=99999999 >"$T/home/diskguard.env"
is "and with the disk full" "$(merge builds 4; said 'GB left'; saw)" "$(printf 'refused\n1')"
exit "$failed"
