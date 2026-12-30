#!/usr/bin/env bash
# Brings this machine to `main`: the main checkout (`git pull --ff-only`) and what the shared web and Metro serve.
# Called from a worktree it pulls the main checkout all the same: that is the one everybody uses, and a worktree's
# branch is its agent's. The main checkout has to be on `main`; otherwise nothing is pulled, and a line
# "pull-main: FAIL" says so.
#   pull-main.sh [--wait <seconds>] [<git pull arguments>]
#   pull-main.sh --later      only the second part, as keepalive.sh calls it while something is left of it
#
# At once, whoever is at work: the main checkout, its packages (`pnpm install --frozen-lockfile`) and its generated
# API; and the machine's copies of our scripts: the wrapper of adb and maestro (machine/emulator-lock) and the gates of
# builds and tests. Nothing is served from there, so a running flow notices none of it.
#
# When nobody uses it: the two servers, each from a tree of its own (machine/served.sh). What they serve is looked at,
# not what this very pull brought, so what was left out, or moved without this script, is made up for.
#   - Metro starts again when apps/mobile, packages, the lockfile, the proto files or a package.json changed: a flow
#     that starts the app loads it from there. It waits for the locks of all emulators, except of flows that run
#     against another Metro (`dev.sh metro-here`), and holds them until the new one answers.
#   - The web takes new files over by itself, which loads an open page again: that waits for the test browsers that have
#     one open. A new lockfile takes a new start, during which nothing answers: that waits for all flows as well, since
#     the app reaches the API through the web.
#   - Neither is waited for when nothing it serves changed.
# --wait says for how many seconds this call waits for them (default 0). What it could not do is one line,
# "not pulled: the shared …", which merge-pr.sh passes on, and is done within five seconds of the moment they are
# free: run/serve-later is there as long as something is left, and keepalive.sh calls this for it, as it
# does when it sees one of the two at another commit than the checkout. A flow that starts
# before that has what was served before to its end. After ten minutes without such a moment it keeps each emulator that
# is free for up to two minutes, so that on a machine with several, which are never all free at once, it still comes.
#
# None of this may leave the checkout dirty: when a tracked file changed, the script says which and exits with status 1
# (nothing is reverted).
set -u
later=0 wait=0
[ "${1:-}" != --later ] || { later=1; shift; }
[ "${1:-}" != --wait ] || { wait=${2:?--wait needs seconds}; shift 2; }
here=$(dirname "$(readlink -f "$0")")
# shellcheck source=tools/agent/machine/emulators.sh
. "$here/machine/emulators.sh"
# shellcheck source=tools/agent/machine/machine.sh
. "$here/machine/machine.sh"
# shellcheck source=tools/agent/machine/served.sh
. "$here/machine/served.sh"
repo=$(main_checkout "$here")
cd "${repo:?not in a checkout}" || exit 1
home=$MACHINE_HOME
# The web's port, as servers.sh has it.
# shellcheck disable=SC1091
[ ! -f "$home/ports.env" ] || . "$home/ports.env"
pending=$home/run/serve-later # "<since> <not before>", in seconds
mkdir -p "$home/run"

# Whether the flow that holds the emulator lock $1 may be using the shared Metro: an app is connected to it,
# or loaded from it after the lock was taken (each load is a line in its log), or the flow has only begun.
may_use_metro() {
  [ "$(connections_to 58085)" -gt 0 ] || [ "$home/logs/metro.log" -nt "$1" ] || [ -z "$(find "$1" -mmin +3)" ]
}
# Every emulator's lock, on the descriptors 21, 22, …; 1, with $busy, when one is still held after $wait seconds.
# Each is kept once it is free, so that flows on several emulators end one by one and none starts meanwhile.
# With $1 = metro an emulator whose flow has another one is passed over.
held=' '
hold_emulators() {
  local n lock until=$((SECONDS + wait))
  [ -e "$(emulator_lock 1)" ] || return 0
  for n in $(seq "$(emulator_count)"); do
    case "$held" in *" $n "*) continue ;; esac
    lock=$(emulator_lock "$n")
    eval "exec $((20 + n))<>\"\$lock\""
    until flock -n $((20 + n)); do
      [ "$1" = metro ] && ! may_use_metro "$lock" && continue 2
      [ "$SECONDS" -lt "$until" ] || { busy="a flow holds an emulator ($(cat "$lock" 2>/dev/null))"; return 1; }
      sleep 1
    done
    held="$held$n "
    printf 'pid=%s since=%s worktree=%s command=pull-main.sh\n' "$$" "$(date '+%F %T')" "$repo" >"$lock"
  done
}
no_browser() {
  local until=$((SECONDS + wait))
  while test_browser_at "${P_WEB:-53000}"; do
    [ "$SECONDS" -lt "$until" ] || { busy="a test browser has a page of it open"; return 1; }
    sleep 1
  done
}
# Runs a command without those descriptors: what it leaves running would keep the locks.
without_locks() { (exec 19>&- 20>&-; for n in $(seq "$(emulator_count)"); do eval "exec $((20 + n))>&-"; done; "$@"); }

# What each server serves, and what it has to start again for.
web_serves=(apps/web packages proto pnpm-lock.yaml pnpm-workspace.yaml ':(glob)**/package.json') web_starts=(pnpm-lock.yaml)
metro_serves=(apps/mobile packages proto pnpm-lock.yaml pnpm-workspace.yaml ':(glob)**/package.json') metro_starts=("${metro_serves[@]}")
# Whether something of the paths changed between two commits; one that is not known counts as a change.
differ() { local from=$1 to=$2; shift 2; ! git diff --quiet "$from" "$to" -- "$@" 2>/dev/null; }
# Whether the running <web|metro> has its files from its own tree. One that an older dev.sh started does not.
in_its_tree() {
  local pid cwd
  pid=$(recorded_pid "$1") && cwd=$(readlink "/proc/$pid/cwd" 2>/dev/null || lsof -a -p "$pid" -d cwd -Fn 2>/dev/null | sed -n 's/^n//p')
  case "${cwd:-}/" in "$(readlink -f "$(served_tree "$1")")"/*) return 0 ;; *) return 1 ;; esac
}
# Moves the shared <web|metro> on to the main checkout's commit. 1 when that failed, 2 when it waits, with $busy.
move_on() {
  local server=$1 tree at started serves starts
  tree=$(served_tree "$server"); at=$(git -C "$tree" rev-parse -q --verify HEAD 2>/dev/null)
  started=$(cat "$home/run/$server.of" 2>/dev/null)
  if [ "$server" = web ]; then serves=("${web_serves[@]}") starts=("${web_starts[@]}")
  else serves=("${metro_serves[@]}") starts=("${metro_starts[@]}"); fi
  if recorded_pid "$server" >/dev/null; then
    # The first time: made beside the one that runs.
    [ -n "$at" ] || { serve_commit "$server" "$repo" "$target" || return 1; }
    if ! in_its_tree "$server" || differ "${started:-none}" "$target" "${starts[@]}" || ! made_ready "$tree"; then
      [ "$server" = metro ] || no_browser || return 2
      hold_emulators "$server" || return 2
      echo "pull-main: the shared $server starts again" >&2
      without_locks "$repo/tools/agent/machine/dev.sh" "$server" >&2 || { echo "pull-main: FAIL the shared $server did not start" >&2; return 1; }
      return 0
    fi
    [ "$server" = metro ] || ! differ "$at" "$target" "${serves[@]}" || no_browser || return 2
  elif [ -z "$at" ]; then return 0; fi # no such server on this machine
  [ "$at" = "$target" ] && made_ready "$tree" || serve_commit "$server" "$repo" "$target"
}
# Both, and the note for keepalive.sh of what is left. One at a time; another one that is at it, or that the
# note says is to try later, takes this pull's commit as well.
serve_main() {
  local server left='' since not_before now target busy failed=0 who
  now=$(date +%s); since=$now not_before=0
  [ ! -s "$pending" ] || read -r since not_before <"$pending"
  [ "$later" = 0 ] || [ "$now" -ge "$not_before" ] || return 0
  exec 19>"$home/run/serve.lock"
  flock -n 19 || { [ "$later" = 1 ] || echo "$since 0" >"$pending"; return 0; }
  # Written first, so that a call which is stopped halfway is made up for.
  echo "$since 0" >"$pending"
  [ "$later" = 0 ] || [ $((now - since)) -lt 600 ] || wait=120
  target=$(git rev-parse HEAD)
  for server in metro web; do
    move_on "$server"
    case $? in
      1) failed=1 ;;
      2) left="$left $server"
        if [ "$server" = metro ]; then who="the shared Metro"; else who="the shared web"; fi
        who="$who still serves $(git -C "$(served_tree "$server")" rev-parse --short=8 HEAD 2>/dev/null): $busy"
        if flock -n "$home/run/keepalive.lock" true; then who="$who; run this again when that is over (no keepalive.sh runs, which would)"
        else who="$who; it follows by itself when that is over"; fi
        [ "$later" = 1 ] || echo "not pulled: $who" >&2 ;;
    esac
  done
  now=$(date +%s)
  if [ "$failed" = 1 ]; then echo "$since $((now + 300))" >"$pending" # not an install every five seconds
  elif [ -n "$left" ]; then
    [ "$wait" -lt 120 ] || [ "$later" = 0 ] || since=$now # the emulators are the flows' again for a while
    echo "$since 0" >"$pending"
  elif [ "$(git rev-parse HEAD)" = "$target" ]; then rm -f "$pending"; fi
  return "$failed"
}

if [ "$later" = 1 ]; then serve_main; exit; fi
branch=$(git branch --show-current)
[ "$branch" = main ] || { echo "pull-main: FAIL the main checkout $repo is on ${branch:-no branch}, not on main: nothing was pulled. Once nobody works in it, run: git -C $repo switch main; then this again" >&2; exit 1; }
# One at a time: agents merge from several worktrees.
exec 20>"$home/run/pull-main.lock"
flock -w 20 20 || { echo "not pulled: another pull of $repo still runs" >&2; exit 0; }
status=0
# A pull that fails leaves the files as they are, and what they need is made all the same.
git pull -q --ff-only "$@" || status=$?
make_ready "$repo" || status=1
wrap_emulator_programs "$repo/tools/agent/machine" >&2 || status=1
renew_gates "$repo/tools/agent/machine" >&2 || status=1
exec 20>&-
serve_main || status=1
exit "$status"
