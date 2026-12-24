#!/usr/bin/env bash
# `git pull --ff-only` for the checkout the shared Metro serves, without the app reloading in the
# middle of a Maestro flow: a pull that changes what Metro watches (apps/mobile, packages, the lockfile,
# the proto files and any package.json, since the steps below rewrite node_modules and the generated
# API) waits for the emulator's lock, makes the pull while it holds it, and keeps it a few seconds
# until Metro has reloaded, so a flow that starts then finds the app settled. Any other pull, a
# checkout Metro does not serve and a machine without the lock go ahead at once.
# In the main checkout (not a worktree) the pull is followed by what the new files need, so Metro
# does not answer "Failed to compile" from old node_modules or an old generated API:
#   - `pnpm install --frozen-lockfile` after a change of pnpm-lock.yaml or any package.json;
#   - `pnpm --filter @tokuly/api run generate` (buf, into the ignored packages/api/src/gen) after a
#     change of proto/, buf.yaml, buf.lock or packages/api/buf.gen.yaml;
#   - `pnpm --filter @tokuly/mobile run generated` (the app's ignored src/generated: seams, licences,
#     the cut-out page) after a change of apps/mobile, packages or the lock file. Metro writes them
#     only when it starts, and the shared one keeps running across pulls;
#   - a restart of the shared Metro (`dev.sh metro`) after a change of pnpm-lock.yaml: the running one
#     knows packages by the folders it started with, and a package whose folder is new is then in the
#     bundle twice (two copies of expo: no `import()` in the app loads any more).
# None may leave the checkout dirty: when a tracked file changed, the script says which and
# exits with status 1 (nothing is reverted).
#   pull-main.sh [--wait <seconds>] [<git pull arguments>]
#     --wait  how long to wait for the lock (default 20); when a flow still runs then nothing is
#             pulled and the exit status is 0 (the next pull brings it up to date)
set -u
wait=20
[ "${1:-}" = --wait ] && { wait=${2:?--wait needs seconds}; shift 2; }
repo=$(git -C "$(dirname "$(readlink -f "$0")")" rev-parse --show-toplevel) || exit 1
cd "$repo" || exit 1
home=${TOKULY_DEV_HOME:-$HOME/tokuly-dev}
lock=$home/run/emulator.lock

# Whether Metro (dev.sh metro, :58085) runs from this checkout.
serves_metro() {
  local pid cwd
  pid=$(cat "$home/run/metro.pid" 2>/dev/null) && kill -0 "$pid" 2>/dev/null || return 1
  cwd=$(readlink "/proc/$pid/cwd" 2>/dev/null || lsof -a -p "$pid" -d cwd -Fn 2>/dev/null | sed -n 's/^n//p')
  [ -n "$cwd" ] || return 1
  case "$cwd/" in "$repo"/*) return 0 ;; *) return 1 ;; esac
}

# The main checkout (the one Metro and the web serve), not a worktree of it.
is_main_checkout() { [ "$(git rev-parse --git-dir)" = "$(git rev-parse --git-common-dir)" ]; }

# What the pull from $1 to HEAD needs: install, then generate. 0 when nothing, 1 when a tracked file
# changed or a step failed.
refresh() {
  local old=$1 dirty_before dirty_after
  is_main_checkout || return 0
  [ "$old" != "$(git rev-parse HEAD)" ] || return 0
  dirty_before=$(git status --porcelain --untracked-files=no)
  if [ -n "$(git diff --name-only "$old" HEAD -- pnpm-lock.yaml ':(glob)**/package.json')" ]; then
    echo "pull-main: dependencies changed: pnpm install --frozen-lockfile" >&2
    pnpm install --frozen-lockfile >&2 || { echo "pull-main: pnpm install failed" >&2; return 1; }
  fi
  if [ -n "$(git diff --name-only "$old" HEAD -- proto buf.yaml buf.lock packages/api/buf.gen.yaml)" ]; then
    echo "pull-main: the API's proto changed: pnpm --filter @tokuly/api run generate" >&2
    pnpm --filter @tokuly/api run generate >&2 || { echo "pull-main: generate failed" >&2; return 1; }
  fi
  if [ -n "$(git diff --name-only "$old" HEAD -- apps/mobile packages pnpm-lock.yaml)" ]; then
    echo "pull-main: the app or a package changed: pnpm --filter @tokuly/mobile run generated" >&2
    pnpm --filter @tokuly/mobile run generated >&2 || { echo "pull-main: the app's generated files failed" >&2; return 1; }
  fi
  if serves_metro && [ -n "$(git diff --name-only "$old" HEAD -- pnpm-lock.yaml)" ]; then
    echo "pull-main: dependencies changed: the shared Metro starts again" >&2
    # Without the emulator's lock: Metro would hold it for as long as it runs.
    tools/agent/machine/dev.sh metro 9>&- >&2 || { echo "pull-main: Metro did not start" >&2; return 1; }
  fi
  dirty_after=$(git status --porcelain --untracked-files=no)
  if [ "$dirty_before" != "$dirty_after" ]; then
    echo "pull-main: install or a generator changed tracked files (a generated file is not ignored?):" >&2
    git status --porcelain --untracked-files=no >&2
    return 1
  fi
}

old=$(git rev-parse HEAD)
if [ -e "$lock" ] && serves_metro; then
  git fetch -q "$@" 2>/dev/null
  upstream=$(git rev-parse -q --verify '@{u}' 2>/dev/null || git rev-parse -q --verify origin/main 2>/dev/null || true)
  if [ -n "$upstream" ] && [ -n "$(git diff --name-only HEAD "$upstream" -- apps/mobile packages pnpm-lock.yaml pnpm-workspace.yaml proto ':(glob)**/package.json' 2>/dev/null)" ]; then
    exec 9<>"$lock"
    if ! flock -w "$wait" 9; then
      echo "not pulled: a flow holds the emulator ($(cat "$lock" 2>/dev/null)); pull again when it is done" >&2
      exit 0
    fi
    printf 'pid=%s since=%s worktree=%s command=pull-main.sh\n' "$$" "$(date '+%F %T')" "$repo" >"$lock"
    git pull -q --ff-only "$@"
    status=$?
    [ "$status" = 0 ] && { refresh "$old" || status=1; }
    sleep 10
    exit "$status"
  fi
fi
git pull -q --ff-only "$@" || exit $?
refresh "$old"
