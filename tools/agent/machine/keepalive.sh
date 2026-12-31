#!/usr/bin/env bash
# Keeps the machine's shared servers going: starts process-compose, which looks after the backing services
# (`tools/dev/infra.sh`), the dev API on :58081, the dev web server on :53000 (or P_WEB of ports.env), Metro for the
# app's debug build on :58085, memguard and diskguard (process-compose.yaml), and starts it again when it is gone.
# Besides, what is no server's work: it writes down what happened when a process went away (the kernel's
# OOM killer, whose count rose and which large processes vanished with it, or something else, with the
# load and the memory left), stops a worktree's extra Vite or Metro nobody uses, and clears stale test browsers. It has the shared web and Metro
# follow main once nobody uses them (pull-main.sh). It also starts what a
# checkout runs for itself (dev.sh …-here), so that this outlives the agent that asked (own-start.sh).
# Run it once, from the main checkout (it starts the dev servers from there):
#   tools/agent/machine/keepalive.sh --start        starts it for good, in place of one that runs; the servers go on as they are
#   tools/agent/machine/keepalive.sh --stop         stops it and the guards; the servers stay
#   tools/agent/machine/keepalive.sh --at-login     macOS: also from every login on (launchd); --no-login undoes it
#   tools/agent/machine/keepalive.sh --dry-run      only says what it would start or stop, beside one that runs
# Where a systemd runs the user's processes that is a user service, `tokuly-keepalive`, which also comes up
# with the machine (`journalctl` has nothing: the log is the file); on macOS after `--at-login` a launchd
# agent (~/Library/LaunchAgents). In a container with a desktop the session's D-Bus starts it, which is no agent's
# process; elsewhere it is a detached process of the shell this is run in, and an agent's ends with the agent. It always writes logs/keepalive.log.
# A change to this script, to a guard or to what they read counts by itself: each looks at its own files and starts
# again. After one to process-compose.yaml or its version, `dev.sh stop` and `--start`, which end the shared servers.
# The servers are those of the checkout this script is in, or of the one TOKULY_REPO names (dev.sh).
# The Android emulators stop by themselves when nobody uses them (tools/agent/android.sh).
# Stale Playwright browsers (their parent gone, ten minutes old) and Chrome's orphaned crash handlers are
# stopped by parent and age, never by name alone. A worktree's Vite server nobody has connected to for
# TOKULY_EXTRA_SERVER_IDLE_MIN (30) minutes is stopped, and its Metro TOKULY_METRO_IDLE_MIN (10) minutes after the
# hold of the emulator it served.
#   TOKULY_KEEPALIVE_INTERVAL=5 seconds between looks
set -u
HERE="$(cd "$(dirname "$(readlink -f "${BASH_SOURCE[0]}")")" && pwd)"
: "${TOKULY_DEV_HOME:=$HOME/tokuly-dev}"
export TOKULY_DEV_HOME
# shellcheck source=tools/agent/machine/machine.sh
. "$HERE/machine.sh"
# shellcheck source=tools/agent/machine/emulators.sh
. "$HERE/emulators.sh"
# shellcheck source=tools/agent/machine/servers.sh
. "$HERE/servers.sh"
# shellcheck source=tools/agent/machine/own-start.sh
. "$HERE/own-start.sh"
# shellcheck source=tools/agent/machine/served.sh
. "$HERE/served.sh"
watch_own_files "$HERE/keepalive.sh" "$HERE/machine.sh" "$HERE/servers.sh" "$HERE/own-start.sh" "$HERE/served.sh"
RUN="$TOKULY_DEV_HOME/run"; LOGS="$TOKULY_DEV_HOME/logs"
DETACHED="$HERE/../../dev/detached"; DEV="$HERE/dev.sh"
MAIN=$(main_checkout "$HERE")
INTERVAL=${TOKULY_KEEPALIVE_INTERVAL:-5}
mkdir -p "$RUN" "$LOGS"

unit=tokuly-keepalive.service
label=app.tokuly.keepalive; agent="$HOME/Library/LaunchAgents/$label.plist"; domain="gui/$(id -u)"
# Ends the one that runs, however it was started.
stop_running() {
  local old
  export XDG_RUNTIME_DIR="${XDG_RUNTIME_DIR:-/run/user/$(id -u)}"
  old=$(cat "$RUN/keepalive.pid" 2>/dev/null)
  ! command -v launchctl >/dev/null || launchctl bootout "$domain/$label" 2>/dev/null
  if [ -n "$old" ] && ps -o args= -p "$old" 2>/dev/null | grep -q 'machine/keepalive\.sh'; then
    systemctl --user stop "$unit" 2>/dev/null || true
    kill "$old" 2>/dev/null
    while kill -0 "$old" 2>/dev/null; do sleep 0.2; done
  fi
  # Its helpers end a moment after it. One from before this option wrote no PID: it is stopped by hand.
  flock -w 10 "$RUN/keepalive.lock" true || { echo "another keepalive holds $RUN/keepalive.lock: stop it, then run this again" >&2; exit 1; }
}
write_agent() {
  mkdir -p "${agent%/*}"
  # ProcessType: launchd slows down a job that says nothing, and what the job starts with it.
  # AbandonProcessGroup: the servers stay when it ends. The files: launchd's own limit of 256 is too few
  # for PostgreSQL and Metro.
  cat >"$agent" <<PLIST
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0"><dict>
  <key>Label</key><string>$label</string>
  <key>ProgramArguments</key><array><string>/bin/bash</string><string>$HERE/keepalive.sh</string></array>
  <key>EnvironmentVariables</key><dict>
    <key>TOKULY_DEV_HOME</key><string>$TOKULY_DEV_HOME</string>
    <key>TOKULY_REPO</key><string>${TOKULY_REPO:-$(cd "$HERE/../../.." && pwd)}</string>
    <key>PATH</key><string>$TOKULY_DEV_HOME/npm/bin:$HOME/.cargo/bin:$HOME/.local/bin:/opt/homebrew/bin:/usr/bin:/bin:/usr/sbin:/sbin</string>
  </dict>
  <key>RunAtLoad</key><true/>
  <key>KeepAlive</key><dict><key>SuccessfulExit</key><false/></dict>
  <key>ProcessType</key><string>Interactive</string>
  <key>AbandonProcessGroup</key><true/>
  <key>SoftResourceLimits</key><dict><key>NumberOfFiles</key><integer>65536</integer></dict>
  <key>StandardOutPath</key><string>$LOGS/keepalive.log</string>
  <key>StandardErrorPath</key><string>$LOGS/keepalive.log</string>
</dict></plist>
PLIST
  plutil -lint -s "$agent"
}
load_agent() { # launchd takes a moment to forget the one before
  for _ in 1 2 3 4 5; do launchctl bootstrap "$domain" "$agent" 2>/dev/null && return; sleep 1; done
  echo "launchd does not take $agent: launchctl bootstrap $domain $agent" >&2; return 1
}
# Has the desktop session's D-Bus start it (a service file, D-Bus specification, "Message Bus Starting Services"):
# a process of the session's, whoever asks.
by_session_bus() {
  local name=com.tokuly.Keepalive dir="${XDG_DATA_HOME:-$HOME/.local/share}/dbus-1/services" bus=org.freedesktop.DBus
  command -v dbus-send >/dev/null && [ -n "${DBUS_SESSION_BUS_ADDRESS:-}" ] || return 1
  mkdir -p "$dir"
  cat >"$dir/$name.service" <<SERVICE
[D-BUS Service]
Name=$name
Exec=/usr/bin/env "TOKULY_DEV_HOME=$TOKULY_DEV_HOME" "TOKULY_REPO=${TOKULY_REPO:-$(cd "$HERE/../../.." && pwd)}" "PATH=$PATH" "$HERE/keepalive.sh" --background
SERVICE
  dbus-send --session --print-reply --dest=$bus /org/freedesktop/DBus $bus.ReloadConfig >/dev/null 2>&1 || return 1
  # The answer is the error of `--background`; the lock says whether it runs.
  dbus-send --session --print-reply --dest=$bus /org/freedesktop/DBus $bus.StartServiceByName "string:$name" uint32:0 >/dev/null 2>&1
  for _ in $(seq 50); do flock -n "$RUN/keepalive.lock" true || return 0; sleep 0.1; done
  return 1
}
DRY=
case "${1:-}" in
  '') ;;
  --dry-run) DRY=1 ;;
  --stop)
    stop_running
    ! servers_running || servers_ask process stop memguard diskguard >/dev/null
    # Those that process-compose does not know: it was killed itself.
    for guard in memguard diskguard; do
      for pid in $(guard_pids "$guard"); do kill_tree "$pid"; done
    done
    echo "keepalive and the guards stopped; the servers stay (dev.sh stop, infra.sh down)"
    [ ! -e "$agent" ] || echo "it starts again at the next login (--no-login)"
    exit 0 ;;
  --at-login)
    command -v launchctl >/dev/null || { echo "--at-login is for macOS: with systemd, --start does it" >&2; exit 2; }
    stop_running
    write_agent && load_agent || exit 1
    echo "keepalive started, also at every login: $agent, $LOGS/keepalive.log"
    exit 0 ;;
  --no-login)
    [ -e "$agent" ] || { echo "it does not start at login"; exit 0; }
    stop_running; rm -f "$agent"
    echo "keepalive stopped and no longer started at login (--start runs it until the machine restarts)"
    exit 0 ;;
  # Starts this script in the background, for good, in place of one that runs.
  --start)
    # One that runs starts its successor: from an agent's shell the new one would end with the agent.
    if [ -z "${TOKULY_SUCCESSOR:-}" ]; then
      old=$(cat "$RUN/keepalive.pid" 2>/dev/null)
      if TOKULY_SUCCESSOR=1 start_outside keepalive-successor "$LOGS/keepalive-successor.log" "$HERE/keepalive.sh" --start >/dev/null; then
        for _ in $(seq 150); do
          new=$(cat "$RUN/keepalive.pid" 2>/dev/null)
          [ "$new" = "$old" ] || ! kill -0 "$new" 2>/dev/null || { echo "keepalive (pid $old) handed over to pid $new: $LOGS/keepalive.log"; exit 0; }
          sleep 0.2
        done
        echo "keepalive did not hand over, see $LOGS/keepalive-successor.log" >&2; exit 1
      fi
    fi
    unset TOKULY_SUCCESSOR
    stop_running
    if [ -e "$agent" ]; then
      write_agent && load_agent || exit 1
    elif systemctl --user show-environment >/dev/null 2>&1; then
      dir="${XDG_CONFIG_HOME:-$HOME/.config}/systemd/user"; mkdir -p "$dir"
      # KillMode: what it starts leaves for a scope of its own (tools/dev/detached); its own helpers end with it.
      cat >"$dir/$unit" <<UNIT
[Unit]
Description=Tokuly's shared development services
[Service]
Environment=TOKULY_DEV_HOME=$TOKULY_DEV_HOME
Environment=TOKULY_REPO=${TOKULY_REPO:-$(cd "$HERE/../../.." && pwd)}
Environment=PATH=$HOME/.cargo/bin:$HOME/.local/bin:/usr/local/bin:/usr/bin:/bin
ExecStart=$HERE/keepalive.sh
StandardOutput=append:$LOGS/keepalive.log
StandardError=append:$LOGS/keepalive.log
Restart=on-failure
[Install]
WantedBy=default.target
UNIT
      # Without lingering the user's services wait for a login and end with it.
      [ "$(loginctl show-user "$(id -un)" -p Linger --value 2>/dev/null)" = yes ] || sudo loginctl enable-linger "$(id -un)"
      systemctl --user daemon-reload && systemctl --user enable -q "$unit" && systemctl --user restart "$unit" || exit 1
    else
      by_session_bus || "$DETACHED" "$HERE/keepalive.sh" >>"$LOGS/keepalive.log" 2>&1 </dev/null &
    fi
    echo "keepalive started: $LOGS/keepalive.log"
    exit 0 ;;
  # What the session's D-Bus runs. It waits two minutes for the name to be taken and starts nothing under it
  # meanwhile, unless what it ran says that it will not come: hence the 1.
  --background) "$DETACHED" "$HERE/keepalive.sh" >>"$LOGS/keepalive.log" 2>&1 </dev/null & exit 1 ;;
  *) echo "usage: keepalive.sh --start | --stop | --at-login | --no-login | --dry-run" >&2; exit 2 ;;
esac
# A dry run has files of its own.
NAME=keepalive${DRY:+-dry-run}
ulimit -n 65536 2>/dev/null || true
exec 9>"$RUN/$NAME.lock"
flock -n 9 || { echo "$NAME is running already"; exit 0; }

echo $$ >"$RUN/$NAME.pid"

say() { echo "$(date '+%F %T') $*"; }
# Values by name, one map each (bash 3.2 has no `declare -A`).
put() { printf -v "$1_${2//[!a-zA-Z0-9]/_}" %s "$3"; } # map name value
get() { local key="$1_${2//[!a-zA-Z0-9]/_}"; echo "${!key:-}"; }

postmaster_pid() { head -1 "$TOKULY_DEV_HOME/data/postgres/postmaster.pid" 2>/dev/null; }

# How many processes the kernel's OOM killer has killed.
oom_kills() { memory_counter oom_kill; }
# Large processes now ("pid comm rss_mb"), to name those that vanished when the OOM killer ran.
big_processes() { processes | awk '$3 >= 300000 {printf "%s %s %d\n", $1, $5, $3 / 1024}' | sort; }
context() { printf 'load %s, memory left %s MB, oom_kill %s' "$(load_now)" "$(mem_available_mb)" "$(oom_kills)"; }

# A service's process vanishing is seen within a fifth of a second and everything running then is
# written to logs/deaths/<time>-<service>.txt: whoever sent the signal is often still there, in the
# command line of the agent's shell that ran it. A process one of the tools stopped (logs/kills.log
# names its PID) is not a death: the log says which tool it was. A checkout's own server has a line in its own log as
# well: one that is killed writes nothing itself, and whoever finds it gone looks there.
watched_pids() { # name pid, one per line
  local p n pid
  pid=$(postmaster_pid); [ -n "$pid" ] && echo "postgres $pid"
  for p in "$RUN"/*.pid; do
    n=${p##*/}; n=${n%.pid}
    case "$n" in web-build | rustc-* | keepalive*) continue ;; esac
    pid=$(cat "$p" 2>/dev/null) && [ -n "$pid" ] && echo "$n $pid"
  done
}
deathwatch() {
  local n i=0 name pid file by names=''
  mkdir -p "$LOGS/deaths"
  while sleep 0.2; do
    if [ $((i % 25)) -eq 0 ]; then
      while read -r name pid; do
        alive "$pid" || continue
        put seen "$name" "$pid"
        case " $names " in *" $name "*) ;; *) names="$names $name" ;; esac
      done < <(watched_pids)
    fi
    i=$((i + 1))
    for name in $names; do
      pid=$(get seen "$name")
      { [ -z "$pid" ] || alive "$pid"; } && continue
      put seen "$name" ""
      by=$(tail -20 "$LOGS/kills.log" 2>/dev/null | grep "pid $pid " | tail -1)
      # Up to the PID: command lines may come after it.
      if [ -n "$by" ]; then by=${by#* * }; say "$name (pid $pid) was stopped: ${by%%: pid "$pid" *}"; continue; fi
      file="$LOGS/deaths/$(date +%F-%H%M%S)-$name.txt"
      { echo "$name pid $pid vanished at $(date '+%F %T.%N')"; echo "load $(load_now)"; echo "--- memory"; memory_report
        echo "--- processes (pid ppid session or group, age, state, command)"; process_report | cut -c1-400; } >"$file" 2>&1
      say "$name (pid $pid) vanished: everything running then is in $file"
      case "$name" in web-* | api-* | metro-* | mediamtx-* | emulator*)
        echo "$(date '+%F %T') this server (pid $pid) is gone, and none of the machine's tools stopped it. What ran then: $file" >>"$LOGS/$name.log" ;;
      esac
    done
  done
}

# Stale test browsers and orphaned crash handlers. A Playwright browser exits by itself when its runner
# dies (the pipe closes), so this is the safety net: a browser of a test profile that has no parent
# any more (its parent is pid 1) and is ten minutes old, with everything below it; a crash handler
# five minutes old with no Chrome process of the same age beside it (a browser starts its handlers in
# its first seconds: the desktop's Chrome keeps its own). Never by name alone.
reap_stale_browsers() {
  local kind pid
  processes | awk -v chrome="$TEST_CHROME" '
    $5 == chrome || $5 ~ /^chrome_crashpad/' | while read -r pid ppid _ age name; do
    printf '%s %s %s %s %s\n' "$pid" "$ppid" "$age" "$name" "$(proc_args "$pid")"
  done | awk -v chrome="$TEST_CHROME" '
    { pid=$1; ppid=$2; age=$3; comm=$4; line=$0 }
    comm == chrome && line !~ /--type=/ { root[pid]=age
      if (ppid == 1 && age > 600 && line ~ /--user-data-dir=[^ ]*\/playwright_chromiumdev_profile-/) print "browser", pid }
    # Other programs have handlers of this name too, on a desktop.
    comm ~ /^chrome_crashpad/ && ppid == 1 && age > 300 && line ~ /[Cc]hrome[\/ ]/ { handler[pid]=age }
    END { for (h in handler) { ok=0; for (r in root) { d=root[r]-handler[h]; if (d < 0) d=-d; if (d <= 6) ok=1 }
          if (!ok) print "handler", h } }' | while read -r kind pid; do
    say "${DRY:+would be }reaping a stale Chrome $kind (pid $pid, parent gone): $(processes | awk -v pid="$pid" '$1 == pid {printf "%d min old, %d MB", $4/60, $3/1024}')"
    [ -z "$DRY" ] || continue
    echo "$(date '+%F %T') keepalive: stale Chrome $kind pid $pid (parent gone)" >>"$LOGS/kills.log"
    if [ "$kind" = browser ]; then kill_tree "$pid"; else kill -9 "$pid" 2>/dev/null; fi
  done
}

# A worktree's extra Vite server nobody is connected to, and its Metro once nobody holds the emulator it is for: after
# the idle time it is stopped, so no place is held by a forgotten server (dev.sh *-here-stop). The time is the
# process's own: one started again under the same name starts from nothing.
stop_idle_extras() {
  local f n pid args port process counted idle limit why
  for f in "$RUN"/web-*.pid "$RUN"/metro-*.pid; do
    [ -f "$f" ] || continue
    n=${f##*/}; n=${n%.pid}
    pid=$(recorded_pid "$n") && args=$(ps -ww -o args= -p "$pid" 2>/dev/null) || continue
    case "$args" in *"vite dev"* | *"expo start"*) ;; *) continue ;; esac
    port=$(sed -n 's/.*--port \([0-9]*\).*/\1/p' <<<"$args")
    [ -n "$port" ] || continue
    process="$pid $(cat "$RUN/$n.start" 2>/dev/null)"
    counted=$(get extra_idle "$n"); idle=15
    [ "${counted% *}" != "$process" ] || idle=$((${counted##* } + 15))
    case "$n" in
      metro-*) limit=${TOKULY_METRO_IDLE_MIN:-10} why="nobody held the emulator it serves"; ! metro_needed "${n#metro-}" "$port" || idle=0 ;;
      *) limit=${TOKULY_EXTRA_SERVER_IDLE_MIN:-30} why="nobody connected to :$port"; [ "$(connections_to "$port")" = 0 ] || idle=0 ;;
    esac
    if [ "$idle" -ge $((limit * 60)) ]; then
      say "${DRY:+would be }stopping $n: $why for $((idle / 60)) minutes ($(context))"
      [ -n "$DRY" ] || case "$n" in web-*) "$DEV" web-here-stop "${n#web-}" ;; metro-*) "$DEV" metro-here-stop "${n#metro-}" ;; esac >>"$LOGS/keepalive-start.log" 2>&1 9>&-
      idle=0
    fi
    put extra_idle "$n" "$process $idle"
  done
}

# process-compose with everything it looks after; what runs already stays as it is.
start_servers() {
  if [ -n "$DRY" ]; then servers_running || say "would start the shared servers"; return; fi
  if servers_start >>"$LOGS/keepalive-start.log" 2>&1; then say "process-compose looks after the shared servers"
  else say "the shared servers did NOT start, see logs/keepalive-start.log ($(context))"; fi
}

say "$NAME started (pid $$) from $HERE: looks every ${INTERVAL}s ($(context))"
prev_oom=$(oom_kills); prev_big=$(big_processes)
# The lock is let go in a step of its own: with `… || starter 9>&- &` bash 3.2 keeps a copy of it for the helper and
# for what waits on each server, and no keepalive could take the place of this one while a server of an agent's runs.
(exec 9>&-; deathwatch) &
if [ -z "$DRY" ]; then (exec 9>&-; starter) & fi
trap 'kill $(jobs -p) 2>/dev/null' EXIT
# The next one has a watch of its own, and takes the lock again.
before_renewal() { kill $(jobs -p) 2>/dev/null; wait; }
start_servers
tick=0
while :; do
  sleep "$INTERVAL"
  renew "$@"
  tick=$((tick + 1))

  # Every look: did the OOM killer run, and which large processes vanished?
  now_oom=$(oom_kills); now_big=$(big_processes)
  if [ "$now_oom" -gt "$prev_oom" ]; then
    gone=""
    while read -r pid name mb; do
      [ -n "$pid" ] && ! kill -0 "$pid" 2>/dev/null && gone="$gone $name($pid, $mb MB)"
    done <<<"$prev_big"
    say "OOM killer ran: oom_kill $prev_oom -> $now_oom; large processes (pid name MB) gone since the last look:${gone:- none seen} ($(context))"
  fi
  prev_oom=$now_oom; prev_big=$now_big

  servers_running || { say "process-compose is not running"; start_servers; }
  # What a pull could not hand to the shared web or Metro yet, or did not know of (pull-main.sh): outside, so that
  # a renewal of this script does not end it halfway. A second one goes away at once.
  if [ -z "$DRY" ] && { [ -e "$RUN/serve-later" ] || served_behind "$MAIN"; }; then
    (exec 9>&-; "$DETACHED" "$HERE/../pull-main.sh" --later >>"$LOGS/serve-later.log" 2>&1 </dev/null) &
  fi
  [ $((tick % 3)) -eq 0 ] || continue
  stop_idle_extras
  [ $((tick % 12)) -ne 0 ] || reap_stale_browsers
done
