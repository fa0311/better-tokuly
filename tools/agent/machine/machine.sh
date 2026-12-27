# shellcheck shell=bash
# shellcheck disable=SC2034 # what is set here is read by the scripts that source it
# What the machine's scripts read of the machine, for those that source this: memory, load, cores, disk,
# processes, and how many heavy jobs of a kind fit. One set of names, with a half for Linux and one for
# macOS: a script asks here and never which system it is on. setup-build.sh puts a copy into
# $TOKULY_DEV_HOME/libexec for the gates, which are copies themselves. Fits bash 3.2 (macOS).
MACHINE_HOME=${TOKULY_DEV_HOME:-$HOME/tokuly-dev}

case "$OSTYPE" in
darwin*)
  # The memory a program can have at once, in MB: free pages, the file cache and what programs marked as
  # purgeable. The system compresses and pages out the rest by itself, so a small number here is not yet
  # a shortage: while the kernel says the pressure is normal, whoever needs <needed> MB may start.
  mem_available_mb() { # [needed]
    vm_stat | awk -v pressure="$(memory_level)" -v needed="${1:-0}" '
      /page size of/ {p=$8} /^Pages (free|purgeable):/ {n+=$3} /^File-backed pages:/ {n+=$3}
      END {mb=int(n * p / 1048576); if (pressure == 1 && mb < needed) mb=needed; print mb}'
  }
  # The kernel's own judgement, as DISPATCH_SOURCE_TYPE_MEMORYPRESSURE gives it to programs: 1 normal,
  # 2 warning (programs give back what they do not need), 4 critical.
  memory_level() { sysctl -n kern.memorystatus_vm_pressure_level; }
  swap_used_mb() { sysctl -n vm.swapusage | awk '{for (i=1; i<NF; i++) if ($i == "used") print int($(i+2))}'; }
  # Sets MEMORY_STATE (ok, short, critical), MEMORY_LEFT (MB) and MEMORY_SAYS. Free memory tells nothing
  # here, so it goes by what the kernel says and by what it does: `short` is a warning that
  # lasts TOKULY_MEMGUARD_WARN_S (60) seconds, since a job of 10 GB brings one of half a minute that ends
  # with the job and costs nobody anything, or TOKULY_MEMGUARD_SWAP_MB (2000) written to swap within a
  # minute, which slows everything down before the kernel warns; `critical` is its word.
  memory_state() {
    local level swap grown
    level=$(memory_level); swap=$(swap_used_mb); MEMORY_LEFT=$(mem_available_mb)
    if [ -z "${SWAP_SINCE:-}" ] || [ $((SECONDS - SWAP_SINCE)) -gt 60 ]; then SWAP_SINCE=$SECONDS SWAP_THEN=$swap; fi
    grown=$((swap - SWAP_THEN))
    if [ "$level" -lt 2 ]; then WARNED_SINCE=; else WARNED_SINCE=${WARNED_SINCE:-$SECONDS}; fi
    MEMORY_SAYS="pressure level $level, swap $swap MB (+$grown within a minute), $MEMORY_LEFT MB at hand"
    MEMORY_STATE=ok
    if { [ -n "$WARNED_SINCE" ] && [ $((SECONDS - WARNED_SINCE)) -ge "${TOKULY_MEMGUARD_WARN_S:-60}" ]; } || [ "$grown" -ge "${TOKULY_MEMGUARD_SWAP_MB:-2000}" ]; then
      # Counted from here again, so that what was stopped has time to show.
      MEMORY_STATE=short WARNED_SINCE='' SWAP_SINCE=''
    fi
    if [ "$level" -ge 4 ]; then MEMORY_STATE=critical; fi
  }
  memory_rule() { echo "at a warning of the kernel that lasts ${TOKULY_MEMGUARD_WARN_S:-60} s, or ${TOKULY_MEMGUARD_SWAP_MB:-2000} MB of new swap within a minute"; }
  memory_counter() { echo 0; } # the kernel counts no kills
  memory_report() { memory_level; sysctl vm.swapusage; vm_stat; }

  load_now() { sysctl -n vm.loadavg | awk '{print $2}'; }
  cores() { sysctl -n hw.ncpu; }
  machine_gb() { echo $(($(sysctl -n hw.memsize) / 1073741824)); }

  # APFS shares its space among volumes: the data volume's free space, without what the system would
  # purge if it had to (Finder counts that as free).
  data_volume() { echo "$MACHINE_HOME"; }
  disk_free_gb() { df -Pk "$1" 2>/dev/null | awk 'END {printf "%d", $4 / 1048576}'; }
  dir_gb() { du -sk "$1" 2>/dev/null | awk '{printf "%d", $1 / 1048576}'; }
  mtime() { stat -f %m "$1"; }
  largest_file() { find "$1" -maxdepth 1 -type f -exec stat -f '%z %N' {} + 2>/dev/null | sort -rn | sed -n '1s|.*/||p'; }

  alive() { kill -0 "$1" 2>/dev/null; }
  # "pid ppid rss-KB age-s name", one process per line; the name is one word (Google_Chrome).
  processes() {
    ps -axo pid=,ppid=,rss=,etime=,comm= | awk '{
      n=split($4, t, /[-:]/); age=t[n] + 60 * t[n-1]; if (n > 2) age+=3600 * t[n-2]; if (n > 3) age+=86400 * t[n-3]
      name=$0; sub(/^ *[0-9]+ +[0-9]+ +[0-9]+ +[^ ]+ +/, "", name); sub(/ +$/, "", name); sub(/.*\//, "", name); gsub(/ /, "_", name)
      print $1, $2, $3, age, name }'
  }
  process_report() { ps -axwwo pid,ppid,pgid,etime,stat,args; }
  proc_args() { ps -ww -o args= -p "$1" 2>/dev/null; }
  proc_matching() { pgrep -lf -- "$1"; } # regular expression: "pid command line"
  proc_env() { ps -Eww -o command= -p "$1" 2>/dev/null | tr ' ' '\n' | sed -n "s/^$2=//p" | tail -1; } # pid, variable
  TEST_CHROME=Google_Chrome
  # A person's own programs run here too, Chrome and other projects' builds among them. A process is ours
  # when it, or one that started it, was called with a path below $TOKULY_DEV_HOME or runs in a checkout.
  ours() { # pid
    local pid=$1 args
    while [ "${pid:-1}" -gt 1 ]; do
      args=$(proc_args "$pid")
      # Everybody's compilations are children of the one sccache server.
      case "$args" in */libexec/sccache*) return 1 ;; *"$MACHINE_HOME/"*) return 0 ;; esac
      in_checkout "$(lsof -a -p "$pid" -d cwd -Fn 2>/dev/null | sed -n 's/^n//p')" && return 0
      pid=$(ps -o ppid= -p "$pid" 2>/dev/null | tr -d ' ')
    done
    return 1
  }
  in_checkout() { # directory
    local dir=$1
    case "$dir/" in "$MACHINE_HOME"/*) return 0 ;; esac
    while [ -n "$dir" ]; do [ -e "$dir/tools/agent/machine/machine.sh" ] && return 0; dir=${dir%/*}; done
    return 1
  }
  connections_to() { netstat -anp tcp | awk -v port=".$1" '$6 == "ESTABLISHED" && substr($4, length($4) - length(port) + 1) == port' | wc -l | tr -d ' '; }

  # Heavy jobs of a kind at once: the Linux box's numbers, which fit its 16 cores, by this machine's cores;
  # type checks by its memory, one for every 18 GB as there.
  gate_number() { # rustc | jobs | tsc | ninja | gradle | e2e-workers
    local n
    case "$1" in
      rustc) n=8 ;; jobs | ninja) n=6 ;; gradle) n=4 ;; e2e-workers) n=3 ;;
      tsc) n=$(($(machine_gb) / 18)); [ "$n" -ge 1 ] || n=1; echo "$n"; return ;;
      *) return 1 ;;
    esac
    n=$((n * $(cores) / 16)); [ "$n" -ge 1 ] || n=1
    echo "$n"
  }
  # pnpm's file of settings for all projects of this user.
  pnpm_config() { if [ -n "${XDG_CONFIG_HOME:-}" ]; then echo "$XDG_CONFIG_HOME/pnpm/config.yaml"; else echo "$HOME/Library/Preferences/pnpm/config.yaml"; fi; }
  ;;
*)
  # Memory left, in MB: under the container's own limit (cgroup v2) the limit minus anonymous and shared
  # memory and the kernel's unreclaimable memory. The file cache is not used memory (the kernel frees it
  # when needed): counting it made every build wait or be killed while 15 GB were free. Past the limit the
  # kernel kills whatever is largest, the shared services included, long before the host's MemAvailable
  # drops. Without a limit it is the host's MemAvailable.
  mem_available_mb() {
    local max
    max=$(cat /sys/fs/cgroup/memory.max 2>/dev/null || echo max)
    if [ "$max" = max ]; then awk '/^MemAvailable/ {print int($2/1024)}' /proc/meminfo; return; fi
    awk -v max="$max" '
      $1 == "anon" {a=$2} $1 == "shmem" {s=$2} $1 == "kernel" {k=$2} $1 == "slab_reclaimable" {r=$2}
      END {printf "%d\n", (max - a - s - k + r) / 1048576}' /sys/fs/cgroup/memory.stat
  }
  # Sets MEMORY_STATE (ok, short, critical), MEMORY_LEFT (MB) and MEMORY_SAYS: `short` below
  # TOKULY_MEMGUARD_MB (2500) of headroom, `critical` below TOKULY_MEMGUARD_FLOOR_MB (1000).
  memory_state() {
    MEMORY_LEFT=$(mem_available_mb)
    MEMORY_SAYS="headroom ${MEMORY_LEFT} MB"
    MEMORY_STATE=ok
    if [ "$MEMORY_LEFT" -lt "${TOKULY_MEMGUARD_MB:-2500}" ]; then
      MEMORY_STATE=short; MEMORY_SAYS="$MEMORY_SAYS < ${TOKULY_MEMGUARD_MB:-2500} MB"
      if [ "$MEMORY_LEFT" -lt "${TOKULY_MEMGUARD_FLOOR_MB:-1000}" ]; then MEMORY_STATE=critical; fi
    fi
  }
  memory_rule() { echo "below ${TOKULY_MEMGUARD_MB:-2500} MB of headroom under the limit"; }
  # The kernel's count of oom | oom_kill | max in this container.
  memory_counter() { awk -v k="$1" '$1 == k {print $2}' /sys/fs/cgroup/memory.events 2>/dev/null || echo 0; }
  memory_report() { cat /sys/fs/cgroup/memory.events; echo "memory.current $(cat /sys/fs/cgroup/memory.current)"; }

  load_now() { cut -d' ' -f1 /proc/loadavg; }
  cores() { nproc; }
  # Of a container its limit, where it has one.
  machine_gb() {
    local bytes limit
    bytes=$(awk '/^MemTotal/ {printf "%d", $2 * 1024}' /proc/meminfo)
    limit=$(cat /sys/fs/cgroup/memory.max 2>/dev/null) || limit=max
    [ "$limit" = max ] || [ "$limit" -ge "$bytes" ] || bytes=$limit
    echo $((bytes / 1073741824))
  }

  data_volume() { echo /home; }
  disk_free_gb() { df --output=avail -BG "$1" 2>/dev/null | tail -1 | tr -dc 0-9; }
  dir_gb() { du -s -BG "$1" 2>/dev/null | cut -f1 | tr -dc 0-9; }
  mtime() { stat -c %Y "$1"; }
  largest_file() { find "$1" -maxdepth 1 -type f -printf '%s %f\n' 2>/dev/null | sort -rn | head -1 | cut -d' ' -f2-; }

  alive() { [ -d "/proc/$1" ]; }
  # "pid ppid rss-KB age-s name", one process per line.
  processes() { ps -eo pid=,ppid=,rss=,etimes=,comm= | awk '{name=$5; for (i=6; i<=NF; i++) name=name "_" $i; print $1, $2, $3, $4, name}'; }
  process_report() { ps -eo pid,ppid,sid,etimes,stat,args --sort=start_time; }
  proc_args() { tr '\0' ' ' < "/proc/$1/cmdline" 2>/dev/null; }
  proc_matching() { pgrep -a -f -- "$1"; } # regular expression: "pid command line"
  proc_env() { tr '\0' '\n' < "/proc/$1/environ" 2>/dev/null | sed -n "s/^$2=//p" | tail -1; } # pid, variable
  TEST_CHROME=chrome
  ours() { :; } # the box is the agents'
  in_checkout() { :; }
  connections_to() { ss -Htn state established "( sport = :$1 )" 2>/dev/null | wc -l; }
  # Heavy jobs of a kind at once.
  gate_number() { # rustc | jobs | tsc | ninja | gradle | e2e-workers
    case "$1" in rustc) echo 8 ;; jobs | ninja) echo 6 ;; tsc) echo 2 ;; gradle) echo 4 ;; e2e-workers) echo 3 ;; *) return 1 ;; esac
  }
  pnpm_config() { echo "${XDG_CONFIG_HOME:-$HOME/.config}/pnpm/config.yaml"; }
  ;;
esac

# The processes of memguard, diskguard or keepalive that act (`--dry-run` only says what it would do). By the
# whole command line: an agent's shell may have the script's name in its own.
guard_pids() { proc_matching "machine/$1\\.sh" | grep -E "^[0-9]+ ([^ ]*/)?bash [^ ]*machine/$1\\.sh *$" | cut -d' ' -f1; }
guard_running() { [ -n "$(guard_pids "$1")" ]; }
# The process and everything below it.
kill_tree() { # pid
  local child
  for child in $(pgrep -P "$1"); do kill_tree "$child"; done
  kill -9 "$1" 2>/dev/null
}
# Whether the process that dev.sh or infra.sh wrote down under <name> still runs: a PID is given to
# another process later, and the start time beside it tells the two apart.
recorded_pid() { # name: prints the PID
  local pid start run=$MACHINE_HOME/run
  pid=$(cat "$run/$1.pid" 2>/dev/null) && [ -n "$pid" ] && alive "$pid" || return 1
  start=$(cat "$run/$1.start" 2>/dev/null)
  [ -z "$start" ] || [ "$(LC_ALL=C ps -o lstart= -p "$pid" 2>/dev/null | tr -s ' ')" = "$start" ] || return 1
  echo "$pid"
}
