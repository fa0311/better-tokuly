#!/usr/bin/env bash
# Whether the backend and all its tests compile once a commit is merged into main:
#   backend-compiles.sh <commit>
# merge-pr.sh asks it for a pull request that touches backend/ or proto/. The quick checks do not compile the
# backend, and an author tests the crates they changed: a field added in one crate and missing in another's tests
# came to main that way. Exit 1 says the first error; the whole output stays in the checkout's scratch folder.
#
# It compiles nothing to run (`cargo check`), through the machine's gate and cache, in the checkout's own build
# directory (scratch.sh). The merged files lie beside it, in the scratch folder, only while this runs, and so does the build
# directory when there was none before.
set -euo pipefail
commit=${1:?usage: backend-compiles.sh <commit>}
here=$(dirname "$(readlink -f "$0")")
# shellcheck source=tools/agent/machine/machine.sh
. "$here/machine/machine.sh"
cd "$here/../.."
if ! (cd backend && cargo --version) >/dev/null 2>&1; then
  echo "this machine has no Rust toolchain, and a change of backend/ or proto/ merges only where it was compiled: merge from the Linux development box or a Mac set up by tools/agent/machine/provision.sh (docs/agents/environments/)" >&2
  exit 1
fi
# The machine's own numbers, as diskguard.sh reads them: on WSL2 the host's drive is what fills up.
# shellcheck disable=SC1091
[ ! -r "$MACHINE_HOME/diskguard.env" ] || . "$MACHINE_HOME/diskguard.env"
room_at=${DISKGUARD_HOST_PATH:-$PWD} keep=${DISKGUARD_THRESHOLD_GB:-25}
free=$(disk_free_gb "$room_at")
if [ "${free:-0}" -lt "$keep" ]; then
  echo "$room_at has ${free:-0} GB left, under the $keep GB that stay free: the backend is not compiled; make room first" >&2
  exit 1
fi

settings=$("$here/scratch.sh" env); eval "$settings"
merged=$TOKULY_SCRATCH/merged log=$TOKULY_SCRATCH/backend-compiles.log took=$MACHINE_HOME/run/backend-compiles.seconds
mkdir -p "$MACHINE_HOME/run"
# One at a time in a checkout; cargo does not get the lock, since what it starts may outlive this (the cache's server).
exec 9>"$TOKULY_SCRATCH/merged.lock"
flock 9
had_target=; [ ! -d "$CARGO_TARGET_DIR" ] || had_target=1
in_use() { # another build of this checkout that began meanwhile
  local lock
  while IFS= read -r lock; do flock -n "$lock" true || return 0; done < <(find "$CARGO_TARGET_DIR" -maxdepth 3 -name '.cargo*lock' 2>/dev/null)
  return 1
}
clean() {
  rm -rf "$merged"
  [ -n "$had_target" ] || in_use || rm -rf "$CARGO_TARGET_DIR"
}
trap clean EXIT
trap 'exit 130' INT TERM

git fetch -q origin main
tree=$(git merge-tree --write-tree origin/main "$commit") || { echo "${commit:0:8} does not merge into main: rebase it" >&2; exit 1; }
rm -rf "$merged"; mkdir -p "$merged"
# Files alone, no checkout of git's: the gate gives a build directory to one checkout, and this is that one's.
git archive "$tree" | tar -x -C "$merged"

last=$(cat "$took" 2>/dev/null || true)
if [ -n "$last" ]; then last="it took $last s last time"; else last="not timed on this machine yet"; fi
echo "compiling the backend and its tests as ${commit:0:8} merged into main ($(git rev-parse --short=8 origin/main)): $last" >&2
began=$(date +%s)
if ! (cd "$merged/backend" && CARGO_TERM_COLOR=never cargo check --locked --workspace --all-targets) >"$log" 2>&1 9>&-; then
  echo "the backend does not compile with ${commit:0:8} merged into main; the first error (all of it: $log):" >&2
  # An error of rustc's ends at an empty line.
  awk '/^error/ { on = 1 } on && (/^$/ || ++n > 20) { exit } on { print "  " $0 }' "$log" >&2
  exit 1
fi
seconds=$(($(date +%s) - began))
echo "$seconds" >"$took"
echo "the backend and its tests compile ($seconds s)" >&2
