#!/usr/bin/env bash
# Runs a command for this worktree on the second build machine, so that a heavy Rust build or test
# does not load the development box.
#   tools/agent/machine/build-box.sh <name> <command...>      run in the copy's backend/
#   tools/agent/machine/build-box.sh <name> --drop            delete the copy and its build directory
# <name> is the checkout's (tools/agent/scratch.sh name), and one that another checkout copied to is refused:
# the copy lives in ~/tokuly-dev/wt/<name> there and builds into
# ~/tokuly-dev/target/<name>. Every run first copies the worktree's files as they are now (tracked and
# new ones, not ignored ones), so nothing needs committing; nothing comes back but the output and the
# exit code. The backing services there are shared like here: a test takes its own database as usual.
# The machine is the SSH host `tokuly-build` of ~/.ssh/config, or $TOKULY_BUILD_BOX; set up as
# docs/agents/environments/linux.md says for a new machine. Exit code 255: the machine is not reachable.
# The command there ends with its connection, however that ends (a `timeout` around this script, a
# closed laptop): this side says every fifteen seconds that it is still there, and the other
# (`--there`, run from the copy) stops the command and what it started after two minutes of silence.
set -euo pipefail
if [ "${1:-}" = --there ]; then # name, command line
  name=$2 command=$3
  exec 3<&0 </dev/null
  # Job control gives the command a process group of its own, which is stopped as one.
  set -m
  bash -c "$command" 3<&- & job=$!
  (
    while read -r -t "${BUILD_BOX_SILENCE:-120}" _ <&3; do :; done
    echo "$(date '+%F %T') build-box.sh stopped the run of $name (group $job): its connection is gone" >>"${TOKULY_DEV_HOME:-$HOME/tokuly-dev}/logs/kills.log"
    kill -TERM -- "-$job"; sleep 5; kill -KILL -- "-$job"
  ) >/dev/null 2>&1 & watch=$!
  set +m
  status=0; wait "$job" || status=$?
  # Ended by itself: the watch goes. Cut off: it finishes what it does.
  if kill -0 -- "-$job" 2>/dev/null; then wait "$watch" || true; else kill -TERM -- "-$watch" 2>/dev/null || true; fi
  exit "$status"
fi
BOX=${TOKULY_BUILD_BOX:-tokuly-build}
name=${1:?name}; shift
case "$name" in *[!A-Za-z0-9._-]*|main|dev-api) echo "build-box: name must be [A-Za-z0-9._-]+ and not main or dev-api" >&2; exit 2;; esac
[ $# -gt 0 ] || { echo "build-box: no command" >&2; exit 2; }
if [ "$1" = --drop ]; then
  exec ssh "$BOX" "rm -rf ~/tokuly-dev/wt/$name ~/tokuly-dev/wt/$name.from ~/tokuly-dev/target/$name"
fi
root=$(git rev-parse --show-toplevel)
cd "$root"
# Whose copy it is, beside it: another checkout's files would replace them in the middle of a build.
from="$(hostname):$root"
owner=$(ssh "$BOX" "mkdir -p ~/tokuly-dev/wt/$name && { [ -e ~/tokuly-dev/wt/$name.from ] || printf '%s\n' $(printf %q "$from") >~/tokuly-dev/wt/$name.from; } && cat ~/tokuly-dev/wt/$name.from")
[ "$owner" = "$from" ] || { echo "build-box: $name is the copy of $owner; take your checkout's name: $("$root/tools/agent/scratch.sh" name), or --drop that copy when its work is done" >&2; exit 2; }
# Tracked and new files, as they are now. The copy keeps the list of what it was sent (`.sent-files`): what
# an earlier run sent and this one does not (deleted here, or of the branch before) is removed there first,
# so that no migration, test or source file of another branch is built along.
sent=$(mktemp); trap 'rm -f "$sent"' EXIT
git ls-files -z --cached --others --exclude-standard | while IFS= read -r -d '' f; do [ -e "$f" ] && printf '%s\0' "$f"; done \
  | LC_ALL=C sort -z -u >"$sent"
ssh "$BOX" "cd ~/tokuly-dev/wt/$name && cat >.sent-files.new && { [ ! -e .sent-files ] || LC_ALL=C comm -z -23 .sent-files .sent-files.new | xargs -0 -r rm -f --; } && mv .sent-files.new .sent-files" <"$sent"
rsync -a --from0 --files-from="$sent" ./ "$BOX:tokuly-dev/wt/$name/"
rm -f "$sent"; trap - EXIT
# Which files differ from main's: the copy has no git, and rustc-gate builds the crates of these incrementally.
{ git diff --name-only "$(git merge-base HEAD origin/main)"; git ls-files --others --exclude-standard; } \
  | ssh "$BOX" "cat > ~/tokuly-dev/wt/$name/.changed-files"
cmd=$(printf '%q ' "$@")
run="eval \"\$(tools/dev/infra.sh env)\" && cd backend && $cmd"
exec ssh "$BOX" "export PATH=\$HOME/.cargo/bin:\$HOME/.local/bin:\$PATH TOKULY_DEV_HOME=\$HOME/tokuly-dev CARGO_TARGET_DIR=\$HOME/tokuly-dev/target/$name CARGO_INCREMENTAL=0
cd ~/tokuly-dev/wt/$name && exec tools/agent/machine/build-box.sh --there $name $(printf %q "$run")" < <(while echo; do sleep "${BUILD_BOX_BEAT:-15}"; done 2>/dev/null)
