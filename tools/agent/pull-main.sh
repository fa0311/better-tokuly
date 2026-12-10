#!/usr/bin/env bash
# `git pull --ff-only` for the checkout the shared Metro serves, without the app reloading in the
# middle of a Maestro flow: a pull that changes what Metro watches (apps/mobile, packages, the lockfile)
# waits for the emulator's lock, makes the pull while it holds it, and keeps it a few seconds until
# Metro has reloaded, so a flow that starts then finds the app settled. Any other pull, a checkout
# Metro does not serve and a machine without the lock go ahead at once.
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
  cwd=$(readlink "/proc/$pid/cwd" 2>/dev/null) || return 1
  case "$cwd/" in "$repo"/*) return 0 ;; *) return 1 ;; esac
}

if [ -e "$lock" ] && serves_metro; then
  git fetch -q "$@" 2>/dev/null
  upstream=$(git rev-parse -q --verify '@{u}' 2>/dev/null || git rev-parse -q --verify origin/main 2>/dev/null || true)
  if [ -n "$upstream" ] && [ -n "$(git diff --name-only HEAD "$upstream" -- apps/mobile packages pnpm-lock.yaml pnpm-workspace.yaml 2>/dev/null)" ]; then
    exec 9<>"$lock"
    if ! flock -w "$wait" 9; then
      echo "not pulled: a flow holds the emulator ($(cat "$lock" 2>/dev/null)); pull again when it is done" >&2
      exit 0
    fi
    printf 'pid=%s since=%s worktree=%s command=pull-main.sh\n' "$$" "$(date '+%F %T')" "$repo" >"$lock"
    git pull -q --ff-only "$@"
    status=$?
    sleep 10
    exit "$status"
  fi
fi
exec git pull -q --ff-only "$@"
