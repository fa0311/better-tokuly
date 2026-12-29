#!/usr/bin/env bash
# `git pull --ff-only` for the checkout the shared Metro serves, without the app reloading in the
# middle of a Maestro flow. Metro serves the checkout as it was when it started (`dev.sh metro`), so a
# pull that changes what it serves (apps/mobile, packages, the lockfile, the proto files and any
# package.json, since the steps below rewrite node_modules and the generated API) starts it again:
# such a pull waits for the locks of all emulators and holds them until the new Metro is up. Any other
# pull and a checkout Metro does not serve go ahead at once.
# In the main checkout (not a worktree) the pull is followed by what is not made from its files as they
# are now, so Metro does not answer "Failed to compile" from old node_modules or an old generated API:
#   - `pnpm install --frozen-lockfile`, from pnpm-lock.yaml and every package.json;
#   - `pnpm --filter @tokuly/api run generate` (buf, into the ignored packages/api/src/gen), from proto/,
#     the buf files and the package's own script.
# Each leaves a note of what it was made from beside its result, and every pull compares the two, also one
# that brings nothing: a step that failed, was stopped or was never run is made up for at the next pull.
# A generated API that is not of proto/VERSION is said in a line starting "pull-main: FAIL", whatever else
# happened, also when nothing could be pulled.
# The app's own generated files (src/generated) are written by `dev.sh metro` as it starts.
# The shared web (`dev.sh web`) starts again after a change of pnpm-lock.yaml: a running one mixes the
# packages it loaded before with their new versions (two copies of React: every page is a 500). The app
# reaches the API through it, so this pull waits for the emulators' locks too.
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

# What each step's result is made from, and the note beside it (`clean` of buf.gen.yaml empties src/gen,
# note included, so a generate that did not finish has none).
install_from=(pnpm-lock.yaml ':(glob)**/package.json')
install_note=node_modules/.made-from
generate_from=(proto buf.yaml buf.lock packages/api/buf.gen.yaml packages/api/scripts)
generate_note=packages/api/src/gen/.made-from
# The paths as they are in the checkout now, in one line.
fingerprint() { git ls-files -z -- "$@" | xargs -0 sha256sum | sha256sum | cut -d' ' -f1; }
# Whether the result with the note $1 is made from something else than the paths after it.
is_behind() { local note=$1; shift; [ "$(cat "$note" 2>/dev/null)" != "$(fingerprint "$@")" ]; }
install_behind() { is_main_checkout && is_behind "$install_note" "${install_from[@]}"; }
generate_behind() { is_main_checkout && is_behind "$generate_note" "${generate_from[@]}"; }

# Says it when the generated API is not of the checkout's version: every call of the app is refused then.
check_client() {
  local made now
  is_main_checkout || return 0
  made=$(sed -n 's/^export const API_VERSION = "\(.*\)";$/\1/p' packages/api/src/gen/version.ts 2>/dev/null)
  now=$(cat proto/VERSION)
  [ "$made" = "$now" ] && return 0
  echo "pull-main: FAIL the generated API client of $repo is of version ${made:-none}, proto/VERSION is $now: the shared Metro serves an app the server refuses; run tools/agent/pull-main.sh there, or see why its generate fails" >&2
  return 1
}

# What the checkout needs after the pull: install, then generate. 0 when nothing, 1 when a tracked file
# changed or a step failed.
refresh() {
  local dirty_before dirty_after
  is_main_checkout || return 0
  dirty_before=$(git status --porcelain --untracked-files=no)
  if install_behind; then
    echo "pull-main: node_modules is behind: pnpm install --frozen-lockfile" >&2
    pnpm install --frozen-lockfile >&2 || { echo "pull-main: FAIL pnpm install; the next pull tries again" >&2; return 1; }
    fingerprint "${install_from[@]}" >"$install_note"
  fi
  if generate_behind; then
    echo "pull-main: the generated API is behind: pnpm --filter @tokuly/api run generate" >&2
    pnpm --filter @tokuly/api run generate >&2 || { echo "pull-main: FAIL generate; the next pull tries again" >&2; return 1; }
    fingerprint "${generate_from[@]}" >"$generate_note"
  fi
  dirty_after=$(git status --porcelain --untracked-files=no)
  if [ "$dirty_before" != "$dirty_after" ]; then
    echo "pull-main: install or a generator changed tracked files (a generated file is not ignored?):" >&2
    git status --porcelain --untracked-files=no >&2
    return 1
  fi
}

# What each shared server has to start again for.
web_paths=(pnpm-lock.yaml)
metro_paths=(apps/mobile packages pnpm-lock.yaml pnpm-workspace.yaml proto ':(glob)**/package.json')
# Starts the shared servers of this checkout again that the pull from $1 to HEAD left behind, and Metro
# also after a step that was made up for ($2 is 1).
restart_servers() {
  local old=$1 made_up=$2 server paths status=0
  for server in metro web; do
    paths=("${web_paths[@]}"); [ "$server" = metro ] && paths=("${metro_paths[@]}")
    serves "$server" || continue
    [ -n "$(git diff --name-only "$old" HEAD -- "${paths[@]}")" ] || { [ "$server" = metro ] && [ "$made_up" = 1 ]; } || continue
    echo "pull-main: the shared $server starts again" >&2
    without_locks "$repo/tools/agent/machine/dev.sh" "$server" >&2 || { echo "pull-main: FAIL the shared $server did not start" >&2; status=1; }
  done
  return "$status"
}

old=$(git rev-parse HEAD)
# Something an earlier pull left undone.
made_up=0
{ install_behind || generate_behind; } && made_up=1
# What a flow on an emulator would notice: a restart of either.
watched=()
serves web && watched=("${web_paths[@]}")
serves metro && watched=("${metro_paths[@]}")
if [ -e "$(emulator_lock 1)" ] && [ ${#watched[@]} -gt 0 ]; then
  git fetch -q "$@" 2>/dev/null
  upstream=$(git rev-parse -q --verify '@{u}' 2>/dev/null || git rev-parse -q --verify origin/main 2>/dev/null || true)
  if [ "$made_up" = 1 ] || { [ -n "$upstream" ] && [ -n "$(git diff --name-only HEAD "$upstream" -- "${watched[@]}" 2>/dev/null)" ]; }; then
    hold_emulators || { check_client; exit 0; }
  fi
fi
status=0
# A pull that fails leaves the files as they are, and what they need is made all the same.
git pull -q --ff-only "$@" || status=$?
refresh || status=1
restart_servers "$old" "$made_up" || status=1
check_client || status=1
exit "$status"
