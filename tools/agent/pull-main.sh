#!/usr/bin/env bash
# `git pull --ff-only` for the main checkout, which the shared web and Metro serve, without the app
# reloading in the middle of a Maestro flow. Called from a worktree it pulls the main checkout all the
# same: that is the one everybody uses, and a worktree's branch is its agent's. The main checkout has to
# be on `main`; otherwise nothing is pulled, and a line "pull-main: FAIL" says so.
# Metro serves the checkout as it was when it started (`dev.sh metro`), so a
# pull that changes what it serves (apps/mobile, packages, the lockfile, the proto files and any
# package.json, since the steps below rewrite node_modules and the generated API) starts it again:
# such a pull waits for the locks of all emulators and holds them until the new Metro is up. It does not
# wait for flows that run against another Metro (`dev.sh metro-here`): the shared one has loaded no app
# since they took their emulator. Any other pull goes ahead at once.
# The pull is followed by what is not made from the checkout's files as they
# are now, so Metro does not answer "Failed to compile" from old node_modules or an old generated API:
#   - `pnpm install --frozen-lockfile`, from pnpm-lock.yaml and every package.json;
#   - `pnpm --filter @tokuly/api run generate` (buf, into the ignored packages/api/src/gen), from proto/,
#     the buf files and the package's own script.
# Each leaves a note of what it was made from beside its result, and every pull compares the two, also one
# that brings nothing: a step that failed, was stopped or was never run is made up for at the next pull.
# A generated API that is not of proto/VERSION is said in a line starting "pull-main: FAIL", whatever else
# happened, also when nothing could be pulled.
# The machine's adb and maestro are wrapped by a copy of machine/emulator-lock, and the gates of builds and tests are
# copies too: a pull puts the current ones there.
# The app's own generated files (src/generated) are written by `dev.sh metro` as it starts.
# The shared web (`dev.sh web`) starts again after a change of pnpm-lock.yaml: a running one mixes the
# packages it loaded before with their new versions (two copies of React: every page is a 500). The app
# reaches the API through it, so this pull waits for the emulators' locks too.
# None may leave the checkout dirty: when a tracked file changed, the script says which and
# exits with status 1 (nothing is reverted).
#   pull-main.sh [--wait <seconds>] [<git pull arguments>]
#     --wait  how long to wait for the locks (default 20); when a flow still runs then nothing is
#             pulled and the exit status is 0 (the next pull brings it up to date); the same for
#             another pull that still runs. Either is one line, "not pulled: …", which merge-pr.sh passes on.
# What such a call left out, the next one brings: it looks at what each shared server was started from
# (run/<server>.of, by dev.sh), not at what this very pull brought, so a server also starts again when the
# checkout moved on without it (a pull stopped before the start, a `git pull` by hand).
set -u
wait=20
[ "${1:-}" = --wait ] && { wait=${2:?--wait needs seconds}; shift 2; }
here=$(dirname "$(readlink -f "$0")")
# The first of `git worktree list` is the main checkout.
repo=$(git -C "$here" worktree list --porcelain | sed -n '1s/^worktree //p')
cd "${repo:?not in a checkout}" || exit 1
home=${TOKULY_DEV_HOME:-$HOME/tokuly-dev}
# shellcheck source=tools/agent/machine/emulators.sh
. "$here/machine/emulators.sh"
# shellcheck source=tools/agent/machine/machine.sh
. "$here/machine/machine.sh"
# Whether the flow that holds the emulator lock $1 may be using the shared Metro: an app is connected to it,
# or loaded from it after the lock was taken (each load is a line in its log), or the flow has only begun.
may_use_metro() {
  [ "$(connections_to 58085)" -gt 0 ] || [ "$home/logs/metro.log" -nt "$1" ] || [ -z "$(find "$1" -mmin +3)" ]
}
# Every emulator's lock, on the descriptors 21, 22, …; 1 when one is still held after $wait seconds.
# Each is kept once it is free, so that flows on several emulators end one by one and none starts meanwhile.
# With $1 = metro only Metro starts again, and an emulator whose flow has another one is passed over.
hold_emulators() {
  local n lock until=$((SECONDS + wait))
  for n in $(seq "$(emulator_count)"); do
    lock=$(emulator_lock "$n")
    eval "exec $((20 + n))<>\"\$lock\""
    until flock -n $((20 + n)); do
      [ "$1" = metro ] && ! may_use_metro "$lock" && continue 2
      [ "$SECONDS" -lt "$until" ] || { echo "not pulled: a flow holds an emulator ($(cat "$lock" 2>/dev/null)); pull again when it is done" >&2; return 1; }
      sleep 1
    done
    printf 'pid=%s since=%s worktree=%s command=pull-main.sh\n' "$$" "$(date '+%F %T')" "$repo" >"$lock"
  done
}
# Runs a command without those descriptors: what it leaves running would keep the emulators locked.
without_locks() { (exec 20>&-; for n in $(seq "$(emulator_count)"); do eval "exec $((20 + n))>&-"; done; "$@"); }

# Whether the shared server <metro|web> (dev.sh) runs from this checkout.
serves() {
  local pid cwd
  pid=$(cat "$home/run/$1.pid" 2>/dev/null) && kill -0 "$pid" 2>/dev/null || return 1
  cwd=$(readlink "/proc/$pid/cwd" 2>/dev/null || lsof -a -p "$pid" -d cwd -Fn 2>/dev/null | sed -n 's/^n//p')
  [ -n "$cwd" ] || return 1
  case "$cwd/" in "$repo"/*) return 0 ;; *) return 1 ;; esac
}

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
install_behind() { is_behind "$install_note" "${install_from[@]}"; }
generate_behind() { is_behind "$generate_note" "${generate_from[@]}"; }

# Says it when the generated API is not of the checkout's version: every call of the app is refused then.
check_client() {
  local made now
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
# The commit the shared <server> was started from; $old, the checkout's before this pull, where nobody noted it.
served() { git rev-parse -q --verify "$(cat "$home/run/$1.of" 2>/dev/null || echo none)^{commit}" || echo "$old"; }
# Starts the shared servers of this checkout again that are of an older one than HEAD in what they serve, and
# Metro also after a step that was made up for ($1 is 1).
restart_servers() {
  local made_up=$1 server paths status=0
  for server in metro web; do
    paths=("${web_paths[@]}"); [ "$server" = metro ] && paths=("${metro_paths[@]}")
    serves "$server" || continue
    [ -n "$(git diff --name-only "$(served "$server")" HEAD -- "${paths[@]}")" ] || { [ "$server" = metro ] && [ "$made_up" = 1 ]; } || continue
    echo "pull-main: the shared $server starts again" >&2
    without_locks "$repo/tools/agent/machine/dev.sh" "$server" >&2 || { echo "pull-main: FAIL the shared $server did not start" >&2; status=1; }
  done
  return "$status"
}

branch=$(git branch --show-current)
[ "$branch" = main ] || { echo "pull-main: FAIL the main checkout $repo is on ${branch:-no branch}, not on main: nothing was pulled. Once nobody works in it, run: git -C $repo switch main; then this again" >&2; exit 1; }
# One at a time: agents merge from several worktrees.
mkdir -p "$home/run"
exec 20>"$home/run/pull-main.lock"
flock -w "$wait" 20 || { echo "not pulled: another pull of $repo still runs" >&2; exit 0; }
old=$(git rev-parse HEAD)
# Something an earlier pull left undone.
made_up=0
{ install_behind || generate_behind; } && made_up=1
# What a flow on an emulator would notice: a restart of either.
if [ -e "$(emulator_lock 1)" ] && { serves web || serves metro; }; then
  git fetch -q "$@" 2>/dev/null
  upstream=$(git rev-parse -q --verify '@{u}' 2>/dev/null || git rev-parse -q --verify origin/main 2>/dev/null || true)
  # Whether the server $1, which runs from here, has to start again for the paths after it.
  behind() { local server=$1; shift; serves "$server" && [ -n "$(git diff --name-only "$(served "$server")" "${upstream:-HEAD}" -- "$@" 2>/dev/null)" ]; }
  restarts=
  [ "$made_up" = 0 ] || restarts=metro
  behind metro "${metro_paths[@]}" && restarts=metro
  behind web "${web_paths[@]}" && restarts=both
  if [ -n "$restarts" ]; then
    hold_emulators "$restarts" || { check_client; exit 0; }
  fi
fi
status=0
# A pull that fails leaves the files as they are, and what they need is made all the same.
git pull -q --ff-only "$@" || status=$?
refresh || status=1
wrap_emulator_programs "$repo/tools/agent/machine" >&2 || status=1
renew_gates "$repo/tools/agent/machine" >&2 || status=1
restart_servers "$made_up" || status=1
check_client || status=1
exit "$status"
