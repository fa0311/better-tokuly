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
set -euo pipefail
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
# Tracked and new files; a tracked file deleted here is left out and removed there.
git ls-files -z --cached --others --exclude-standard | while IFS= read -r -d '' f; do [ -e "$f" ] && printf '%s\0' "$f"; done \
  | rsync -a --from0 --files-from=- --delete-missing-args ./ "$BOX:tokuly-dev/wt/$name/"
# Which files differ from main's: the copy has no git, and rustc-gate builds the crates of these incrementally.
{ git diff --name-only "$(git merge-base HEAD origin/main)"; git ls-files --others --exclude-standard; } \
  | ssh "$BOX" "cat > ~/tokuly-dev/wt/$name/.changed-files"
cmd=$(printf '%q ' "$@")
exec ssh "$BOX" "export PATH=\$HOME/.cargo/bin:\$HOME/.local/bin:\$PATH TOKULY_DEV_HOME=\$HOME/tokuly-dev CARGO_TARGET_DIR=\$HOME/tokuly-dev/target/$name CARGO_INCREMENTAL=0
cd ~/tokuly-dev/wt/$name && eval \"\$(tools/dev/infra.sh env)\" && cd backend && $cmd"
