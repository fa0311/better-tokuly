#!/usr/bin/env bash
# Keeps the machine from running out of memory (which reboots it and kills every agent).
# When available memory drops below the threshold, the largest compiler process is killed:
# the build that owned it fails and is simply run again, which is far cheaper than a reboot.
# Never touches infrastructure, editors or agent processes, nor the Android emulator or the Docker
# VM (QEMU): every agent shares them, and a killed one fails all their runs at once.
# "Memory" is what is left under the container's own limit where there is one (cgroup v2), else the
# host's: past the limit the kernel's OOM killer picks the victims itself, and it picks services.
#   setsid nohup tools/agent/machine/memguard.sh >> $TOKULY_DEV_HOME/logs/memguard.log 2>&1 &
: "${TOKULY_DEV_HOME:=$HOME/tokuly-dev}"
set -u
# Memory left, in MB: the host's (MemAvailable), and what is left under this container's own
# memory limit (cgroup v2), which is lower than the host's here and which the kernel enforces
# alone: past it its OOM killer takes whatever it likes, the shared services included.
host_mb() { awk '/^MemAvailable/ {print int($2/1024)}' /proc/meminfo; }
cgroup_mb() { # empty without a limit
  local max cur inactive
  max=$(cat /sys/fs/cgroup/memory.max 2>/dev/null || true)
  { [ -n "$max" ] && [ "$max" != max ]; } || return 0
  cur=$(cat /sys/fs/cgroup/memory.current 2>/dev/null || echo 0)
  inactive=$(awk '$1 == "inactive_file" {print $2}' /sys/fs/cgroup/memory.stat 2>/dev/null || echo 0)
  echo $(( (max - cur + ${inactive:-0}) / 1048576 ))
}
THRESHOLD_MB=${MEMGUARD_THRESHOLD_MB:-8000}
# Under the container's limit the guard acts with this much left (the host's threshold is a
# reboot's margin; here the margin is only the OOM killer's).
CGROUP_THRESHOLD_MB=${MEMGUARD_CGROUP_THRESHOLD_MB:-4000}
# The lower of the two, on the host's scale.
available() {
  local h c; h=$(host_mb); c=$(cgroup_mb)
  [ -n "$c" ] && [ $((c + THRESHOLD_MB - CGROUP_THRESHOLD_MB)) -lt "$h" ] && h=$((c + THRESHOLD_MB - CGROUP_THRESHOLD_MB))
  echo "$h"
}
echo "$(date '+%F %T') memguard started (pid $$): kills the largest build below ${THRESHOLD_MB} MB of host memory or ${CGROUP_THRESHOLD_MB} MB under the container's limit; now $(host_mb) MB host, $(cgroup_mb) MB under the limit"
beat=$SECONDS
while sleep 2; do
  available_mb=$(available)
  # One line an hour, so that an empty log means a dead guard and not a quiet machine.
  [ $((SECONDS - beat)) -ge 3600 ] && { echo "$(date '+%F %T') memguard alive: ${available_mb} MB available, nothing killed"; beat=$SECONDS; }
  [ "$available_mb" -ge "$THRESHOLD_MB" ] && continue
  # The largest build process of any kind (rustc, clippy, C/C++ compilers, linkers, Gradle, test
  # browsers), the API crate's compilation last: only one runs at a time (rustc-gate) and killing it
  # only restarts it. Victims under 1 GB are skipped unless memory is nearly gone: killing a 0.2 GB
  # browser every five seconds freed nothing and starved the tests while the machine hung.
  proto=$(pgrep -f -- '--crate-name tokuly_proto ' | tr '\n' ' ')
  floor_kb=$(( available_mb < 3000 ? 0 : 1048576 ))
  pick() { ps -eo pid,rss,comm --no-headers --sort=-rss | awk -v skip=" $proto" -v floor="$floor_kb" "$1"' && $2 >= floor { if (index(skip, " " $1 " ") == 0) { print $1; exit } }'; }
  victim=$(pick '$3 ~ /^(rustc|clippy-driver|cc1plus|clang\+\+|clang|mold|ld|java|chrome)$/')
  [ -z "$victim" ] && victim=$(ps -eo pid,rss,comm --no-headers --sort=-rss | awk '$3 == "rustc" {print $1; exit}')
  if [ -n "$victim" ]; then
    echo "$(date '+%F %T') memory left ${available_mb} MB (host $(host_mb) MB, under the container's limit $(cgroup_mb) MB) < ${THRESHOLD_MB} MB: killing $(ps -o comm=,rss= -p "$victim" | awk '{printf "%s (%.1f GB)", $1, $2/1048576}') pid $victim"
    kill -9 "$victim" 2>/dev/null
    sleep 3
  fi
done
