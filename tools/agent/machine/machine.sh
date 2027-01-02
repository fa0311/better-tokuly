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
  # What processes hold together, in MB, by the kernel's count: `ps` shows only what is in memory as it is, and a
  # process that waits is compressed within half a minute (measured: 421 MB held, 0 MB shown).
  held_mb() { footprint -f bytes "$@" 2>/dev/null | awk '$1 == "phys_footprint:" {n+=$2} END {print int(n / 1048576)}'; }
  # The three that hold most: "MB pid", one to a line.
  hold_most() { top -l 1 -o mem -stats pid,mem 2>/dev/null | awk '$1 ~ /^[0-9]+\*?$/ && $2 ~ /[MG]/ && n++ < 3 {print int($2 * ($2 ~ /G/ ? 1024 : 1)), int($1)}'; }
  process_report() { ps -axwwo pid,ppid,pgid,etime,stat,args; }
  proc_args() { ps -ww -o args= -p "$1" 2>/dev/null; }
  proc_matching() { pgrep -lf -- "$1"; } # regular expression: "pid command line"
  proc_env() { ps -Eww -o command= -p "$1" 2>/dev/null | tr ' ' '\n' | sed -n "s/^$2=//p" | tail -1; } # pid, variable
  working_dir() { lsof -a -p "$1" -d cwd -Fn 2>/dev/null | sed -n 's/^n//p'; } # pid
  TEST_CHROME=Google_Chrome
  # A person's own programs run here too, Chrome and other projects' builds among them. A process is ours
  # when it, or one that started it, was called with a path below $TOKULY_DEV_HOME or runs in a checkout.
  ours() { # pid
    local pid=$1 args
    while [ "${pid:-1}" -gt 1 ]; do
      args=$(proc_args "$pid")
      # Everybody's compilations are children of the one sccache server.
      case "$args" in */libexec/sccache*) return 1 ;; *"$MACHINE_HOME/"*) return 0 ;; esac
      in_checkout "$(working_dir "$pid")" && return 0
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
  # Where a process and those it started listen: `tcp 127.0.0.1:58081`, one to a line; a UDP port counts as one.
  listens_at() { # pid
    local pids
    pids=$(printf '%s\n' "$1" $(pgrep -P "$1") | paste -sd, -)
    { lsof -nP -a -p "$pids" -iTCP -sTCP:LISTEN -Fn; lsof -nP -a -p "$pids" -iUDP -Fn | sed 's/^n/u/'; } 2>/dev/null |
      sed -n '/->/d; s/^n/tcp /p; s/^u/udp /p' | sort -u
  }
  # From here on the system gives ports to whoever asks for any.
  first_outgoing_port() { sysctl -n net.inet.ip.portrange.first; }
  # The processes that have a connection to a port of this machine.
  connected_to() { lsof -nP -iTCP:"$1" -sTCP:ESTABLISHED -Fpn 2>/dev/null | awk -v to=":$1" '/^p/ {pid=substr($0, 2)} /^n/ && substr($0, length($0) - length(to) + 1) == to {print pid}' | sort -u; }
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
  # What all heavy jobs of ours may take together, in MB, each counted at its most. They are not at their most together:
  # with 32 of 36 GB counted they held 27, and the kernel calls the pressure normal up to 31 held (measured: mac.md).
  # TOKULY_ROOM_MB: another number for one command; empty, it asks nobody and starts.
  room_mb() { echo "${TOKULY_ROOM_MB-$((($(machine_gb) - 4) * 1024))}"; }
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
  # What processes hold together, in MB.
  held_mb() { ps -o rss= -p "$(printf '%s,' "$@")" | awk '{n+=$1} END {print int(n / 1024)}'; }
  # The three that hold most: "MB pid", one to a line.
  hold_most() { processes | sort -rn -k3,3 | awk 'NR <= 3 {print int($3 / 1024), $1}'; }
  process_report() { ps -eo pid,ppid,sid,etimes,stat,args --sort=start_time; }
  # Of a process that has ended since: nothing, and no word about the file that is gone.
  proc_args() { { tr '\0' ' ' < "/proc/$1/cmdline"; } 2>/dev/null; }
  proc_matching() { pgrep -a -f -- "$1"; } # regular expression: "pid command line"
  proc_env() { { tr '\0' '\n' < "/proc/$1/environ"; } 2>/dev/null | sed -n "s/^$2=//p" | tail -1; } # pid, variable
  working_dir() { readlink "/proc/$1/cwd" 2>/dev/null; } # pid
  TEST_CHROME=chrome
  ours() { :; } # the box is the agents'
  in_checkout() { :; }
  # Where a process and those it started listen: `tcp 127.0.0.1:58081`, one to a line; a UDP port counts as one.
  listens_at() { # pid
    ss -Hltunp 2>/dev/null | awk -v pids="$1 $(pgrep -P "$1" | tr '\n' ' ')" '
      BEGIN { n = split(pids, p, " ") }
      { for (i = 1; i <= n; i++) if (index($0, "pid=" p[i] ",")) { print $1, $5; next } }' | sort -u
  }
  # From here on the system gives ports to whoever asks for any.
  first_outgoing_port() { cut -f1 /proc/sys/net/ipv4/ip_local_port_range; }
  connected_to() { ss -Htnp state established "( dport = :$1 )" 2>/dev/null | grep -o 'pid=[0-9]*' | cut -d= -f2 | sort -u; }
  connections_to() { ss -Htn state established "( sport = :$1 )" 2>/dev/null | wc -l; }
  # Heavy jobs of a kind at once.
  gate_number() { # rustc | jobs | tsc | ninja | gradle | e2e-workers
    case "$1" in rustc) echo 8 ;; jobs | ninja) echo 6 ;; tsc) echo 2 ;; gradle) echo 4 ;; e2e-workers) echo 3 ;; *) return 1 ;; esac
  }
  room_mb() { :; } # no sum: under the container's limit `mem_available_mb` is exact, and the gates ask that
  pnpm_config() { echo "${XDG_CONFIG_HOME:-$HOME/.config}/pnpm/config.yaml"; }
  ;;
esac

# The processes of memguard, diskguard or keepalive that act (`--dry-run` only says what it would do). By the
# whole command line: an agent's shell may have the script's name in its own.
guard_pids() { proc_matching "machine/$1\\.sh" | grep -E "^[0-9]+ ([^ ]*/)?bash [^ ]*machine/$1\\.sh *$" | cut -d' ' -f1; }
guard_running() { [ -n "$(guard_pids "$1")" ]; }
# --- What fits beside what runs already: macOS never says that memory is out, it compresses and swaps until everything
# is slow, and then memguard stops a server or a browser in the middle of somebody's run. So whoever starts one of
# these heavy jobs asks first (`wait_for_room`) and waits, saying for what: dev.sh (a web build, an extra Vite or Metro), android.sh
# (an emulator), one-android-build.gradle, tsc-gate (the app's tests) and the browser tests' machine-gate.ts.
#
# What a job takes at its most with all it starts, in MB, and what it is called. The kernel's count for a program
# (`footprint`), which has what is compressed or in swap too: the resident size leaves that out.
job() { # kind: sets JOB_MB, JOB_ONE and JOB_MANY
  case "$1" in
    emulator) JOB_MB=6300 JOB_ONE="an emulator" JOB_MANY=emulators ;;
    metro) JOB_MB=1200 JOB_ONE="a Metro" JOB_MANY=Metros ;;
    vite) JOB_MB=1300 JOB_ONE="a development web server" JOB_MANY="development web servers" ;;
    web-build) JOB_MB=2400 JOB_ONE="a web build" JOB_MANY="web builds" ;;
    android-build) JOB_MB=9400 JOB_ONE="an Android build" JOB_MANY="Android builds" ;;
    idle-gradle) JOB_MB=7000 JOB_ONE="the idle daemon of an Android build that ended" JOB_MANY="idle daemons of Android builds that ended" ;;
    app-tests) JOB_MB=6500 JOB_ONE="a run of the app's tests" JOB_MANY="runs of the app's tests" ;;
    # Playwright itself, and each worker with its browser.
    browser-tests-*) JOB_MB=$((600 + 1250 * ${1##*-})) JOB_ONE="a browser test run with ${1##*-} at once" JOB_MANY="browser test runs with ${1##*-} at once" ;;
    rust-build) JOB_MB=2500 JOB_ONE="a Rust build" JOB_MANY="Rust builds" ;;
    *) return 1 ;;
  esac
}
# The kinds of the heavy jobs that run, one line for each. By what they are called with and only ours: the owner's are
# in what the room leaves out. A test run and an Android build are there from the moment their gate let them in; the
# daemon of a build that still waits for its turn or for room is not there yet, and is no idle one either.
jobs_running() {
  local kind pid file run=$MACHINE_HOME/run builds
  builds=$(sed -n 's/^pid=\([0-9]*\) .*/\1/p' "$run/android-build.holder" 2>/dev/null)
  ps -axwwo pid=,args= | awk '
    / [^ ]*\/vite\/bin\/vite\.js build/ {print "web-build", $1}
    / [^ ]*\/vite\/bin\/vite\.js dev/ {print "vite", $1}
    / [^ ]*\/expo\/bin\/cli start/ {print "metro", $1}
    / org\.gradle\.launcher\.daemon\.bootstrap\.GradleDaemon / {print "idle-gradle", $1}
    / [^ ]*\/jest\/bin\/jest\.js/ {print "app-tests", $1}
    $2 ~ /\/qemu-system-[^\/]*$/ && / -avd tokuly/ {print "emulator", $1}
    $2 ~ /\/cargo$/ && $3 ~ /^(build|test|check|clippy|nextest|run)$/ {print "rust-build", $1}' |
    while read -r kind pid; do
      [ "$pid" != "$builds" ] && ours "$pid" || continue
      [ "$kind" != idle-gradle ] || [ ! -e "$run/android-build.waiting/$pid" ] || continue
      echo "$kind"
    done
  for file in "$run"/playwright-slots/*.holder "$run"/android-build.holder; do
    pid=$(sed -n 's/^pid=\([0-9]*\) .*/\1/p' "$file" 2>/dev/null)
    [ -n "$pid" ] && alive "$pid" || continue
    case "$file" in */android-build.holder) echo android-build ;; *) echo "browser-tests-$(sed -n 's/^pid=[0-9]* workers=\([0-9]*\) .*/\1/p' "$file" | grep . || echo 3)" ;; esac
  done
}
gb() { awk -v mb="$1" 'BEGIN {printf "%.1f", mb / 1024}'; }
# Whether one more job of a kind fits; ROOM_SAYS is what runs, with what each takes.
room_for() { # kind
  local need one kind count sum=0 room
  room=$(room_mb); ROOM_SAYS=
  [ -n "$room" ] || return 0
  job "$1" || return 0
  need=$JOB_MB one=$JOB_ONE
  while read -r count kind; do
    [ -n "$kind" ] && job "$kind" || continue
    sum=$((sum + count * JOB_MB))
    [ "$count" = 1 ] && kind=$JOB_ONE || kind="$count $JOB_MANY"
    ROOM_SAYS="${ROOM_SAYS:+$ROOM_SAYS, }$kind ($(gb $((count * JOB_MB))) GB)"
  done < <(sort <<<"${ROOM_RUNS-$(jobs_running)}" | uniq -c)
  # Alone everything fits: whatever its size, waiting for nobody would never end.
  [ "$sum" = 0 ] || [ $((sum + need)) -le "$room" ] || {
    ROOM_SAYS="$one ($(gb "$need") GB) does not fit beside $ROOM_SAYS: together more than the $(gb "$room") GB there are for us"
    return 1
  }
}
# Who waits for room has a ticket in run/room.line: `<when it came>-<pid>`, with the kind in it. Of those that fit, the
# one that came first starts. One that does not fit is passed by those that do, but not for ever: once it has waited ten
# minutes, what would keep it waiting makes way. That is a job that ends by itself (a build, a test run): none starts
# before it any more, unless it would not fit without them either. And it is the emulators, when it does not fit beside
# what stays: they are handed from one run to the next without an end, so one that is let go is stopped instead.
ROOM_PATIENCE=600 # seconds
room_line() { # its ticket or nothing: the tickets before it, as "<file> <seconds it waits> <kind>"; those of the dead go
  local ticket name kind
  for ticket in "$MACHINE_HOME"/run/room.line/*; do
    [ -e "$ticket" ] && [ "$ticket" != "${1:-}" ] || break
    name=${ticket##*/}; kind=$(cat "$ticket" 2>/dev/null)
    if alive "${name##*-}" && job "$kind"; then echo "$ticket $(($(date +%s) - ${name%%-*})) $kind"; else rm -f "$ticket"; fi
  done
}
# Whether a kind fits beside what does not end by itself.
fits_beside_what_stays() { # kind
  local ROOM_RUNS=${ROOM_RUNS-$(jobs_running)}
  ROOM_RUNS=$(grep -xE 'emulator|metro|vite' <<<"$ROOM_RUNS" || true)
  room_for "$1"
}
room_turn() { # kind, its ticket: whether it starts; ROOM_SAYS is why not
  local _ waited kind ROOM_RUNS
  ROOM_RUNS=$(jobs_running)
  while read -r _ waited kind; do
    if room_for "$kind"; then job "$kind"; ROOM_SAYS="$JOB_ONE came first and fits"; return 1; fi
    if [ "$waited" -ge "$ROOM_PATIENCE" ] && fits_beside_what_stays "$kind"; then
      job "$kind"; ROOM_SAYS="$JOB_ONE has waited $((waited / 60)) minutes and goes next"; return 1
    fi
  done < <(room_line "$2")
  room_for "$1"
}
# Whether an emulator that is free now is to be stopped rather than used; ROOM_SAYS is for what.
emulators_make_way() {
  local _ waited kind
  [ -n "$(room_mb)" ] || return 1
  while read -r _ waited kind; do
    [ "$waited" -ge "$ROOM_PATIENCE" ] && ! fits_beside_what_stays "$kind" || continue
    job "$kind"; ROOM_SAYS="$JOB_ONE has waited $((waited / 60)) minutes for the room of an emulator"; return 0
  done < <(room_line)
  return 1
}
# Waits until one more job of a kind fits and has its turn. The lock is held for the look alone, and by the one that
# starts until it had the time to show itself among those that run. An emulator nobody holds makes way
# (`stop-when-idle` of android.sh looks at run/room.wanted), so what a job waits for always ends.
wait_for_room() { # kind
  local said='' why ticket run=$MACHINE_HOME/run
  [ -n "$(room_mb)" ] && [ -d "$run" ] || return 0
  mkdir -p "$run/room.line"
  # The process that waits, also where that is a part of a script.
  ticket=$run/room.line/$(date +%s)-$(exec sh -c 'echo $PPID'); echo "$1" >"$ticket"
  while :; do
    exec 98>"$run/room.lock"
    # `wait` ends at once with a signal, which a command in the foreground holds up. What waits here has none of the
    # caller's locks (an emulator's, a web build's): the caller may be killed, and they are free then.
    flock -w 2 98 || {
      [ -n "$said" ] || echo "room: another job has just started; waiting until it shows what it takes" >&2
      said=${said:-start}; flock 98 6>&- 7>&- 8>&- 9>&- & wait "$!"
    }
    ! room_turn "$1" "$ticket" || break
    exec 98>&-
    # Said again only when it waits for something else: room, or somebody before it.
    case "$ROOM_SAYS" in *"does not fit"*) why=room ;; *) why=line ;; esac
    [ "$said" = "$why" ] || echo "room: $ROOM_SAYS; waiting" >&2
    said=$why; touch "$run/room.wanted"
    sleep "${TOKULY_ROOM_LOOK:-5}" 6>&- 7>&- 8>&- 9>&- & wait "$!"
  done
  rm -f "$ticket" "$run/room.wanted"
  [ -z "$said" ] || echo "room: there is room now, starting" >&2
  sleep "${TOKULY_ROOM_SETTLE:-10}" >/dev/null 2>&1 </dev/null 6>&- 7>&- 8>&- 9>&- &
  exec 98>&-
}
# Whether somebody waits for room at this moment.
room_wanted() { [ -n "$(find "$MACHINE_HOME/run/room.wanted" -mmin -1 2>/dev/null)" ]; }

# The gates run from copies outside the checkout (setup-build.sh, setup-android.sh): puts the current ones in the
# place of those that are there, and says so. Renamed into place: a gate that runs keeps the file it began with.
renew_gates() { # the checkout's tools/agent/machine
  local from to
  while read -r from to; do
    [ -e "$1/$from" ] && [ -e "$to" ] && ! cmp -s "$1/$from" "$to" || continue
    # Another program may have that name: plain sccache.
    [ "$from" != rustc-gate ] || grep -q rustc-gate "$to" || continue
    cp -p "$1/$from" "$to.new" && mv -f "$to.new" "$to" && echo "${to##*/} is $1/$from now"
  done <<GATES
machine.sh $MACHINE_HOME/libexec/machine.sh
tsc-gate $MACHINE_HOME/libexec/tsc-gate
rustc-gate $HOME/.cargo/bin/sccache
one-android-build.gradle $MACHINE_HOME/gradle/init.d/one-android-build.gradle
one-android-build.gradle $HOME/.gradle/init.d/one-android-build.gradle
GATES
}

# bash goes on with the script it read at its start, so a guard that runs for days would never hear of a change to
# it. `watch_own_files` writes down what it was started from, and `renew` starts it again in its place, with the same
# PID, once one of those files is another. Not from a file that is half written or no longer a script.
watch_own_files() { OWN_FILES=("$@"); OWN_STATE=$(own_state); }
own_state() { cat "${OWN_FILES[@]}" 2>/dev/null | cksum; }
renew() { # the script's arguments…; `before_renewal`, where it is defined, ends what the script has running
  local now file
  now=$(own_state)
  [ "$now" != "$OWN_STATE" ] || return 0
  sleep 1; [ "$(own_state)" = "$now" ] || return 0
  for file in "${OWN_FILES[@]}"; do [ -s "$file" ] && bash -n "$file" 2>/dev/null || return 0; done
  echo "$(date '+%F %T') ${OWN_FILES[0]##*/} or what it reads has changed: it starts again (pid $$)"
  ! declare -F before_renewal >/dev/null || before_renewal
  exec bash "${OWN_FILES[0]}" "$@"
}
# The process and everything below it.
kill_tree() { # pid
  local child
  for child in $(pgrep -P "$1"); do kill_tree "$child"; done
  kill -9 "$1" 2>/dev/null
}
# Whether a process is another or comes from it. Not by the group: pnpm gives what it runs one of its own.
started_by() { # <pid> <pid it may come from>
  local pid=$1
  while [ "${pid:-0}" -gt 1 ]; do
    [ "$pid" != "$2" ] || return 0
    pid=$(ps -o ppid= -p "$pid" | tr -d ' ')
  done
  return 1
}
# Playwright's browsers: the Chrome process of a test profile that has no --type.
test_browser_pids() {
  local pid
  for pid in $(pgrep -f -- '--user-data-dir=[^ ]*/playwright_chromiumdev_profile'); do
    proc_args "$pid" | grep -q -- '--type=' && continue
    processes | grep -q "^$pid .* $TEST_CHROME\$" && ours "$pid" && echo "$pid"
  done
}
# Whether one of them has a page of the server at this port open: a development server's page keeps a socket to it.
test_browser_at() { # port
  local browsers pid browser
  browsers=$(test_browser_pids); [ -n "$browsers" ] || return 1
  for pid in $(connected_to "$1"); do
    for browser in $browsers; do ! started_by "$pid" "$browser" || return 0; done
  done
  return 1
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
