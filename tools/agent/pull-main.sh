#!/usr/bin/env bash
# `git pull --ff-only` for the checkout the shared Metro serves, without the app reloading in the
# middle of a Maestro flow: a pull that changes what Metro watches (apps/mobile, packages, the lockfile,
# the proto files and any package.json, since the steps below rewrite node_modules and the generated
# API) waits for the locks of all emulators, makes the pull while it holds them, and keeps them a few seconds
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
#     bundle twice (two copies of expo: no `import()` in the app loads any more);
#   - a restart of the shared web (`dev.sh web`) after a change of pnpm-lock.yaml, for the same reason:
#     it mixes packages it loaded before with their new versions (two copies of React: every page is
#     a 500). The app reaches the API through it, so this pull waits for the emulators' locks too.
# None may leave the checkout dirty: when a tracked file changed, the script says which and
# exits with status 1 (nothing is reverted).
#   pull-main.sh [--wait <seconds>] [<git pull arguments>]
#     --wait  how long to wait for the locks (default 20); when a flow still runs then nothing is
#             pulled and the exit status is 0 (the next pull brings it up to date)
set -u
wait=20
[ "${1:-}" = --wait ] && { wait=${2:?--wait needs seconds}; shift 2; }
repo=$(git -C "$(dirname "$(readlink -f "$0")")" rev-parse --show-toplevel) || exit 1
cd "$repo" || exit 1
home=${TOKULY_DEV_HOME:-$HOME/tokuly-dev}
# shellcheck source=tools/agent/machine/emulators.sh
. "$repo/tools/agent/machine/emulators.sh"
# Every emulator's lock, on the descriptors 21, 22, …; 1 when one is still held after $wait seconds.
# Each is kept once it is free, so that flows on several emulators end one by one and none starts meanwhile.
hold_emulators() {
  local n lock until=$((SECONDS + wait)) left
  for n in $(seq "$(emulator_count)"); do
    lock=$(emulator_lock "$n"); left=$((until - SECONDS))
    eval "exec $((20 + n))<>\"\$lock\""
    flock -w "$((left > 0 ? left : 1))" $((20 + n)) || { echo "not pulled: a flow holds an emulator ($(cat "$lock" 2>/dev/null)); pull again when it is done" >&2; return 1; }
    printf 'pid=%s since=%s worktree=%s command=pull-main.sh\n' "$$" "$(date '+%F %T')" "$repo" >"$lock"
  done
}
# Runs a command without those descriptors: what it leaves running would keep the emulators locked.
without_locks() { (for n in $(seq "$(emulator_count)"); do eval "exec $((20 + n))>&-"; done; "$@"); }

# Whether the shared server <metro|web> (dev.sh) runs from this checkout.
serves() {
  local pid cwd
  pid=$(cat "$home/run/$1.pid" 2>/dev/null) && kill -0 "$pid" 2>/dev/null || return 1
  cwd=$(readlink "/proc/$pid/cwd" 2>/dev/null || lsof -a -p "$pid" -d cwd -Fn 2>/dev/null | sed -n 's/^n//p')
  [ -n "$cwd" ] || return 1
  case "$cwd/" in "$repo"/*) return 0 ;; *) return 1 ;; esac
}

# The main checkout (the one Metro and the web serve), not a worktree of it.
is_main_checkout() { [ "$(git rev-parse --git-dir)" = "$(git rev-parse --git-common-dir)" ]; }

# What the pull from $1 to HEAD needs: install, then generate. 0 when nothing, 1 when a tracked file
# changed or a step failed.
refresh() {
  local old=$1 server dirty_before dirty_after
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
  if [ -n "$(git diff --name-only "$old" HEAD -- pnpm-lock.yaml)" ]; then
    for server in metro web; do
      serves "$server" || continue
      echo "pull-main: dependencies changed: the shared $server starts again" >&2
      without_locks tools/agent/machine/dev.sh "$server" >&2 || { echo "pull-main: the shared $server did not start" >&2; return 1; }
    done
  fi
  dirty_after=$(git status --porcelain --untracked-files=no)
  if [ "$dirty_before" != "$dirty_after" ]; then
    echo "pull-main: install or a generator changed tracked files (a generated file is not ignored?):" >&2
    git status --porcelain --untracked-files=no >&2
    return 1
  fi
}

old=$(git rev-parse HEAD)
# What a flow on an emulator would notice: whatever Metro watches, and a restart of the web.
watched=()
serves web && watched=(pnpm-lock.yaml)
serves metro && watched=(apps/mobile packages pnpm-lock.yaml pnpm-workspace.yaml proto ':(glob)**/package.json')
if [ -e "$(emulator_lock 1)" ] && [ ${#watched[@]} -gt 0 ]; then
  git fetch -q "$@" 2>/dev/null
  upstream=$(git rev-parse -q --verify '@{u}' 2>/dev/null || git rev-parse -q --verify origin/main 2>/dev/null || true)
  if [ -n "$upstream" ] && [ -n "$(git diff --name-only HEAD "$upstream" -- "${watched[@]}" 2>/dev/null)" ]; then
    hold_emulators || exit 0
    git pull -q --ff-only "$@"
    status=$?
    [ "$status" = 0 ] && { refresh "$old" || status=1; }
    sleep 10
    exit "$status"
  fi
fi
git pull -q --ff-only "$@" || exit $?
refresh "$old"
