#!/usr/bin/env bash
# Keeps the container under its memory limit (past it the kernel's OOM killer takes the largest
# processes, the shared API and the emulator among them) by stopping what frees memory first, before
# the kernel chooses. Builds do not get killed to make room for others: they wait for memory before
# they start (rustc-gate), so a kill here is the exception.
#
# The headroom is what is left under the limit without the file cache: limit minus anonymous memory,
# shared memory and the kernel's unreclaimable memory. Page cache is not "used": the kernel frees it
# when it is needed, and counting it kept the old guard below its threshold nearly all the time and
# killing a small rustc every few seconds, which freed nothing.
#
# Below TOKULY_MEMGUARD_MB (2500) of headroom it stops, one per round, the first of:
#   1. a test browser (Playwright's Chrome, the biggest tree first; its test fails and is run again),
#   2. an extra web server of a worktree (`dev.sh web-here`/`web-build-here`; the shared one is never touched),
#   3. a compiler holding 1 GB or more, the youngest first (the least work lost); below 1 GB of
#      headroom any compiler.
# Never: Postgres or any shared service, the shared API, web or Metro, the Android emulator and the
# Docker VM (every agent shares them: a kill fails all their runs at once), agents and editors.
# The kernel's own counters (oom, oom_kill, max) are written to run/memory.prom (Prometheus text) and
# logs/oom-counters.tsv when they rise, so a rise is visible; env-check.sh and the watchdog read them.
#   tools/dev/detached tools/agent/machine/memguard.sh >> $TOKULY_DEV_HOME/logs/memguard.log 2>&1 &
: "${TOKULY_DEV_HOME:=$HOME/tokuly-dev}"
set -u
RUN="$TOKULY_DEV_HOME/run"; LOGS="$TOKULY_DEV_HOME/logs"
mkdir -p "$RUN" "$LOGS"
CG=/sys/fs/cgroup
LIMIT_MB=${TOKULY_MEMGUARD_MB:-2500}
FLOOR_MB=${TOKULY_MEMGUARD_FLOOR_MB:-1000}

stat_bytes() { awk -v k="$1" '$1 == k {print $2}' "$CG/memory.stat" 2>/dev/null; }
# Headroom in MB under the container's limit; the host's MemAvailable where there is no limit.
headroom_mb() {
  local max
  max=$(cat "$CG/memory.max" 2>/dev/null || echo max)
  if [ "$max" = max ]; then awk '/^MemAvailable/ {print int($2/1024)}' /proc/meminfo; return; fi
  awk -v max="$max" '
    $1 == "anon" {a=$2} $1 == "shmem" {s=$2} $1 == "kernel" {k=$2} $1 == "slab_reclaimable" {r=$2}
    END {printf "%d\n", (max - a - s - k + r) / 1048576}' "$CG/memory.stat"
}
event() { awk -v k="$1" '$1 == k {print $2}' "$CG/memory.events" 2>/dev/null || echo 0; }

# --- victims ---------------------------------------------------------------------------------
tree_rss_mb() { # root pid -> its whole tree's RSS in MB
  ps -eo pid=,ppid=,rss= | awk -v root="$1" '
    {ppid[$1]=$2; rss[$1]=$3; n++} END {
      for (p in ppid) { q=p; while (q != "" && q != 0 && q != 1) { if (q == root) { sum+=rss[p]; break } q=ppid[q] } }
      printf "%d\n", sum/1024 }'
}
kill_tree() { # pid: the process and everything below it
  local pid=$1 child
  for child in $(pgrep -P "$pid"); do kill_tree "$child"; done
  kill -9 "$pid" 2>/dev/null
}
# Playwright's browsers: the Chrome process of a test profile that has no --type, biggest tree first.
test_browser() {
  local pid best='' best_mb=299 mb
  for pid in $(pgrep -f -- '--user-data-dir=/tmp/playwright_chromiumdev_profile' ); do
    tr '\0' ' ' < "/proc/$pid/cmdline" 2>/dev/null | grep -q -- '--type=' && continue
    [ "$(cat "/proc/$pid/comm" 2>/dev/null)" = chrome ] || continue
    mb=$(tree_rss_mb "$pid"); [ "$mb" -gt "$best_mb" ] && { best=$pid; best_mb=$mb; }
  done
  echo "$best"
}
# The server of a worktree (pid files web-<name>.pid; the shared web is web.pid).
extra_web() {
  local f pid
  for f in "$RUN"/web-*.pid; do
    [ -f "$f" ] || continue
    case "$f" in */web-build.*) continue ;; esac
    pid=$(cat "$f" 2>/dev/null) && [ -d "/proc/$pid" ] && { echo "$pid"; return; }
  done
}
compiler() { # $1: minimum RSS in KB; the youngest
  ps -eo pid=,etimes=,rss=,comm= --sort=etimes | awk -v floor="$1" '$4 ~ /^(rustc|clippy-driver|cc1plus|clang\+\+|clang|mold|ld)$/ && $3 >= floor {print $1; exit}'
}

describe() { ps -o comm=,rss= -p "$1" 2>/dev/null | awk '{printf "%s (%.1f GB alone)", $1, $2/1048576}'; }
say() { echo "$(date '+%F %T') $*"; }

# --- the counters ------------------------------------------------------------------------------
prev_oom=$(event oom); prev_kill=$(event oom_kill); prev_max=$(event max)
export_counters() { # headroom
  local oom kill max
  oom=$(event oom); kill=$(event oom_kill); max=$(event max)
  { echo "tokuly_cgroup_oom_total $oom"; echo "tokuly_cgroup_oom_kill_total $kill"; echo "tokuly_cgroup_max_events_total $max"
    echo "tokuly_cgroup_headroom_mb $1"; } > "$RUN/memory.prom.tmp" && mv "$RUN/memory.prom.tmp" "$RUN/memory.prom"
  if [ "$oom" != "$prev_oom" ] || [ "$kill" != "$prev_kill" ]; then
    say "KERNEL OOM: oom $prev_oom -> $oom, oom_kill $prev_kill -> $kill (headroom $1 MB): the kernel killed something at the limit"
    printf '%s\t%s\t%s\t%s\n' "$(date +%s)" "$oom" "$kill" "$1" >> "$LOGS/oom-counters.tsv"
  fi
  prev_oom=$oom; prev_kill=$kill; prev_max=$max
}

say "memguard started (pid $$): stops a test browser, then an extra web server, then a compiler below ${LIMIT_MB} MB of headroom under the limit; headroom now $(headroom_mb) MB, oom $prev_oom, oom_kill $prev_kill"
beat=$SECONDS
while sleep 2; do
  h=$(headroom_mb)
  export_counters "$h"
  [ $((SECONDS - beat)) -ge 3600 ] && { say "memguard alive: headroom ${h} MB, oom $prev_oom, oom_kill $prev_kill, nothing stopped"; beat=$SECONDS; }
  [ "$h" -ge "$LIMIT_MB" ] && continue
  victim=$(test_browser); what="test browser"
  if [ -z "$victim" ]; then victim=$(extra_web); what="extra web server"; fi
  if [ -z "$victim" ]; then victim=$(compiler 1048576); what="compiler"; fi
  if [ -z "$victim" ] && [ "$h" -lt "$FLOOR_MB" ]; then victim=$(compiler 0); what="compiler"; fi
  if [ -n "$victim" ]; then
    say "headroom ${h} MB < ${LIMIT_MB} MB: stopping $what $(describe "$victim") pid $victim"
    kill_tree "$victim"
    sleep 4
  fi
done
