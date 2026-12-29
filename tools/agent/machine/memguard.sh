#!/usr/bin/env bash
# Stops what frees memory first before the machine runs out of it. On Linux that keeps the container under
# its memory limit (past it the kernel's OOM killer takes the largest processes, the shared API and the
# emulator among them); on macOS, which compresses and swaps instead of killing, it keeps everything from
# slowing to a crawl. Builds do not get killed to make room for others: they wait for memory before
# they start (rustc-gate), so a kill here is the exception.
#
# When memory is short is the machine's to say (`memory_state` in machine.sh). Linux: by the headroom,
# what is left under the limit without the file cache: limit minus anonymous memory, shared memory and
# the kernel's unreclaimable memory. Page cache is not "used": the kernel frees it when it is needed, and
# counting it kept the old guard below its threshold nearly all the time and killing a small rustc every
# few seconds, which freed nothing. macOS: by the kernel's memory pressure and by how fast swap grows.
#
# While memory is short (Linux: below TOKULY_MEMGUARD_MB, 2500) it stops one per round, the biggest first with all it
# started, of
#   - the test browsers (Playwright's Chrome; its test fails and is run again),
#   - the extra web servers of the worktrees (`dev.sh web-here`/`web-build-here`; the shared one is never touched),
#   - the compilers that hold 1 GB or more, of two alike the youngest (the least work lost); when it is critical
#     (Linux: below TOKULY_MEMGUARD_FLOOR_MB, 1000) any compiler.
# A browser or a server under 0.3 GB stays: stopping it frees nothing, and costs somebody their run.
# Never: Postgres or any shared service, the shared API, web or Metro, the Android emulator and the
# Docker VM (every agent shares them: a kill fails all their runs at once), agents and editors, and on a
# Mac nothing that is not the project's (`ours` in machine.sh). Where only those are left it says so, with
# the largest processes: whoever looks for what slowed or ended finds the cause here. A shared server that
# ends is started again by process-compose, the emulator by the next `android.sh use`; a checkout's own
# server is not, and its line says whose it was. Whatever it stops is in logs/kills.log too, and a server has it as
# the last line of its own log.
# The kernel's own counters (oom, oom_kill, max) are written to run/memory.prom (Prometheus text) and
# logs/oom-counters.tsv when they rise, so a rise is visible; env-check.sh and the watchdog read them.
# process-compose runs it (servers.sh), its log is logs/memguard.log. When this file or machine.sh changes (a pull),
# it starts again by itself.
# With --dry-run it stops nothing and says what it would have stopped.
: "${TOKULY_DEV_HOME:=$HOME/tokuly-dev}"
set -u
RUN="$TOKULY_DEV_HOME/run"; LOGS="$TOKULY_DEV_HOME/logs"
mkdir -p "$RUN" "$LOGS"
DRY=; [ "${1:-}" = --dry-run ] && DRY=1
HERE=$(dirname "$(readlink -f "$0")")
# shellcheck source=tools/agent/machine/machine.sh
. "$HERE/machine.sh"
watch_own_files "$HERE/memguard.sh" "$HERE/machine.sh"

# --- victims ---------------------------------------------------------------------------------
tree_rss_mb() { # root pid -> its whole tree's RSS in MB
  ps -eo pid=,ppid=,rss= | awk -v root="$1" '
    {ppid[$1]=$2; rss[$1]=$3; n++} END {
      for (p in ppid) { q=p; while (q != "" && q != 0 && q != 1) { if (q == root) { sum+=rss[p]; break } q=ppid[q] } }
      printf "%d\n", sum/1024 }'
}
LEAST_MB=300 # what a browser or a server has to hold for its end to free anything
# What may be stopped, one line each: MB with what it started, PID, the server's name or -, what it is.
# Playwright's browsers: the Chrome process of a test profile that has no --type.
test_browsers() {
  local pid mb
  for pid in $(pgrep -f -- '--user-data-dir=[^ ]*/playwright_chromiumdev_profile' ); do
    proc_args "$pid" | grep -q -- '--type=' && continue
    processes | grep -q "^$pid .* $TEST_CHROME\$" || continue
    ours "$pid" || continue
    mb=$(tree_rss_mb "$pid"); [ "$mb" -lt "$LEAST_MB" ] || echo "$mb $pid - test browser"
  done
}
# The servers of the worktrees (pid files web-<name>.pid; the shared web is web.pid): the recorded process of a
# development server is pnpm, and the gigabyte is its child's.
extra_webs() {
  local f name pid mb
  for f in "$RUN"/web-*.pid; do
    [ -f "$f" ] || continue
    name=${f##*/}; name=${name%.pid}
    case "$name" in web-build) continue ;; esac
    pid=$(recorded_pid "$name") || continue
    mb=$(tree_rss_mb "$pid"); [ "$mb" -lt "$LEAST_MB" ] || echo "$mb $pid $name extra web server"
  done
}
compilers() { # $1: minimum RSS in KB; the youngest first
  local pid
  for pid in $(processes | sort -n -k4,4 | awk -v floor="$1" '$5 ~ /^(rustc|clippy-driver|cc1plus|clang\+\+|clang|mold|ld)$/ && $3 >= floor {print $1}'); do
    ours "$pid" && echo "$(tree_rss_mb "$pid") $pid - compiler"
  done
}
# The biggest of them; of two alike the one that comes first.
biggest() {
  local floor=1048576; [ "$MEMORY_STATE" != critical ] || floor=0
  { test_browsers; extra_webs; compilers "$floor"; } | sort -s -rn -k1,1 | head -1
}

# The three largest, for whoever has to make room.
largest() { processes | sort -rn -k3,3 | head -3 | awk '{printf "%s%s (%.1f GB) pid %s", (NR > 1 ? ", " : ""), $5, $3/1048576, $1}'; }
describe() { processes | awk -v pid="$1" -v tree="$(tree_rss_mb "$1")" '$1 == pid {printf "%s (%.1f GB with what it started)", $5, tree/1024}'; }
say() { echo "$(date '+%F %T') $*"; }

# --- the counters ------------------------------------------------------------------------------
prev_oom=$(memory_counter oom); prev_kill=$(memory_counter oom_kill)
export_counters() { # headroom
  local oom kill max
  oom=$(memory_counter oom); kill=$(memory_counter oom_kill); max=$(memory_counter max)
  { echo "tokuly_cgroup_oom_total $oom"; echo "tokuly_cgroup_oom_kill_total $kill"; echo "tokuly_cgroup_max_events_total $max"
    echo "tokuly_cgroup_headroom_mb $1"; } > "$RUN/memory.prom.tmp" && mv "$RUN/memory.prom.tmp" "$RUN/memory.prom"
  if [ "$oom" != "$prev_oom" ] || [ "$kill" != "$prev_kill" ]; then
    say "KERNEL OOM: oom $prev_oom -> $oom, oom_kill $prev_kill -> $kill (headroom $1 MB): the kernel killed something at the limit"
    printf '%s\t%s\t%s\t%s\n' "$(date +%s)" "$oom" "$kill" "$1" >> "$LOGS/oom-counters.tsv"
  fi
  prev_oom=$oom; prev_kill=$kill
}

memory_state
say "memguard ${DRY:+(dry run) }started (pid $$): stops the biggest of the test browsers, extra web servers and compilers $(memory_rule); now $MEMORY_SAYS, oom $prev_oom, oom_kill $prev_kill"
beat=$SECONDS
said=
helpless=-60 # when it last said that it may stop nothing
while sleep 2; do
  renew "$@"
  memory_state
  [ -n "$DRY" ] || export_counters "$MEMORY_LEFT"
  [ $((SECONDS - beat)) -ge 3600 ] && { say "memguard alive: $MEMORY_SAYS, oom $prev_oom, oom_kill $prev_kill, nothing stopped"; beat=$SECONDS; }
  [ "$MEMORY_STATE" = ok ] && { said=; continue; }
  victim=; server=; what=
  read -r _ victim server what < <(biggest)
  [ "$server" != - ] || server=
  if [ -n "$DRY" ]; then
    # Once for each victim: nothing changes by saying it.
    if [ "$said" != "${victim:-none}" ]; then
      if [ -n "$victim" ]; then say "$MEMORY_SAYS: would stop $what $(describe "$victim") pid $victim"
      else say "$MEMORY_SAYS: would find nothing to stop"; fi
    fi
    said=${victim:-none}
  elif [ -n "$victim" ]; then
    stopping="$what ${server:+$server, }$(describe "$victim") pid $victim"
    say "$MEMORY_SAYS: stopping $stopping"
    echo "$(date '+%F %T') memguard: $stopping ($MEMORY_SAYS)" >>"$LOGS/kills.log"
    kill_tree "$victim"
    # Where whoever finds it gone looks: a process that is killed writes nothing itself.
    [ -z "$server" ] || say "memguard stopped this server: $MEMORY_SAYS (tools/agent/machine/memguard.sh). Start it again with the command that started it." >>"$LOGS/$server.log"
    sleep 4
  elif [ $((SECONDS - helpless)) -ge 60 ]; then
    say "$MEMORY_SAYS: nothing left that may be stopped; the largest are $(largest)"
    helpless=$SECONDS
  fi
done
