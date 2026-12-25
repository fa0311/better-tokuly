#!/usr/bin/env bash
# Keeps the shared dev services and the guards up, and writes down what happened when one went away:
# the infrastructure (`tools/dev/infra.sh`, with the map's tile server on :58090), the dev API on :58081, the dev web server on :53000 (or P_WEB of ports.env), Metro for the app's debug build on :58085,
# memguard and diskguard. A service that stays down for two looks (about 30 s) is started again by
# the same command as after a container restart; the log says when, what, and what the machine was
# doing: the kernel's OOM killer (the cgroup's oom_kill count rose, and which large processes
# vanished with it) or something else, and the load and the memory left.
# Run it once, from the main checkout (it starts the dev servers from there):
#   tools/agent/machine/keepalive.sh --start        starts it for good, in place of one that runs
#   tools/agent/machine/keepalive.sh --stop         stops it and the guards; the servers stay
#   tools/agent/machine/keepalive.sh --at-login     macOS: also from every login on (launchd); --no-login undoes it
#   tools/agent/machine/keepalive.sh --dry-run      only says what it would start or stop, beside one that runs
# Where a systemd runs the user's processes that is a user service, `tokuly-keepalive`, which also comes up
# with the machine (`journalctl` has nothing: the log is the file); on macOS after `--at-login` a launchd
# agent (~/Library/LaunchAgents), elsewhere a detached process. It always writes logs/keepalive.log.
# `--start` again after pulling a change to this script: it takes over (after a change to a guard, `--stop` first).
# The servers are those of the checkout this script is in, or of the one TOKULY_REPO names (dev.sh).
# The Android emulators stop by themselves when nobody uses them (tools/agent/android.sh).
# Services are also given a low OOM score every few looks where the container allows it (it does not
# here: without CAP_SYS_RESOURCE a score cannot be lowered, every process starts at 800, and the
# order is made by raising: compilations 900, test browsers 1000). Stale Playwright browsers (their
# parent gone, ten minutes old) and Chrome's orphaned crash handlers are stopped by parent and age,
# never by name alone, and a worktree's Vite or Metro server nobody has connected to for
# TOKULY_EXTRA_SERVER_IDLE_MIN (30) minutes is stopped.
#   TOKULY_KEEPALIVE_INTERVAL=5 seconds between looks, TOKULY_KEEPALIVE_COOLDOWN=120 seconds before
#   a service is started again.
set -u
HERE="$(cd "$(dirname "$(readlink -f "${BASH_SOURCE[0]}")")" && pwd)"
: "${TOKULY_DEV_HOME:=$HOME/tokuly-dev}"
export TOKULY_DEV_HOME
# shellcheck source=tools/agent/machine/machine.sh
. "$HERE/machine.sh"
# The shared web's port: 53000 unless $TOKULY_DEV_HOME/ports.env sets P_WEB (tools/dev/infra.sh reads it too).
[ -f "$TOKULY_DEV_HOME/ports.env" ] && . "$TOKULY_DEV_HOME/ports.env"
: "${P_WEB:=53000}"
RUN="$TOKULY_DEV_HOME/run"; LOGS="$TOKULY_DEV_HOME/logs"
INFRA="$HERE/../../dev/infra.sh"; DETACHED="$HERE/../../dev/detached"; DEV="$HERE/dev.sh"
INTERVAL=${TOKULY_KEEPALIVE_INTERVAL:-5}
COOLDOWN=${TOKULY_KEEPALIVE_COOLDOWN:-120}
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
DRY=
case "${1:-}" in
  '') ;;
  --dry-run) DRY=1 ;;
  --stop)
    stop_running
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
      "$DETACHED" "$HERE/keepalive.sh" >>"$LOGS/keepalive.log" 2>&1 </dev/null &
    fi
    echo "keepalive started: $LOGS/keepalive.log"
    exit 0 ;;
  *) echo "usage: keepalive.sh --start | --stop | --at-login | --no-login | --dry-run" >&2; exit 2 ;;
esac
# A dry run has files of its own: who finds keepalive's lock held (dev-api-build.sh) counts on its work.
NAME=keepalive${DRY:+-dry-run}
ulimit -n 65536 2>/dev/null || true
exec 9>"$RUN/$NAME.lock"
flock -n 9 || { echo "$NAME is running already"; exit 0; }

echo $$ >"$RUN/$NAME.pid"

say() { echo "$(date '+%F %T') $*"; }
# Values by name, one map each (bash 3.2 has no `declare -A`).
put() { printf -v "$1_${2//[!a-zA-Z0-9]/_}" %s "$3"; } # map name value
get() { local key="$1_${2//[!a-zA-Z0-9]/_}"; echo "${!key:-}"; }

# One infrastructure service per line: name, port its health is judged by.
infra_ports="valkey:6379 nats:4222 rustfs:9000 clickhouse:8123 meili:7700 mailpit:8025 mediamtx:9997 livekit:7880 tiles:58090"
port_open() { timeout 3 bash -c "exec 3<>/dev/tcp/127.0.0.1/$1" 2>/dev/null; }
postmaster_pid() { head -1 "$TOKULY_DEV_HOME/data/postgres/postmaster.pid" 2>/dev/null; }
postgres_up() { local p; p=$(postmaster_pid); [ -n "$p" ] && kill -0 "$p" 2>/dev/null && ps -o comm= -p "$p" 2>/dev/null | grep -qE '(^|/)postgres *$'; }
api_up() { [ "$(curl -s -m 10 -o /dev/null -w '%{http_code}' http://127.0.0.1:58081/healthz)" = 200 ]; }

# How many processes the kernel's OOM killer has killed.
oom_kills() { memory_counter oom_kill; }
# Large processes now ("pid comm rss_mb"), to name those that vanished when the OOM killer ran.
big_processes() { processes | awk '$3 >= 300000 {printf "%s %s %d\n", $1, $5, $3 / 1024}' | sort; }
context() { printf 'load %s, memory left %s MB, oom_kill %s' "$(load_now)" "$(mem_available_mb)" "$(oom_kills)"; }

# Keep the services below the builds in the OOM killer's list (lowering needs no privilege).
protect() {
  local pid p
  for p in "$RUN"/*.pid; do
    case "$p" in */mediamtx-* | */api-* | */web-* | */metro-*) continue ;; esac
    pid=$(cat "$p" 2>/dev/null) || continue
    [ -w "/proc/$pid/oom_score_adj" ] && echo "${TOKULY_DEV_OOM_ADJ:--500}" >"/proc/$pid/oom_score_adj" 2>/dev/null
  done
  pid=$(postmaster_pid); [ -n "$pid" ] && [ -w "/proc/$pid/oom_score_adj" ] && echo "${TOKULY_DEV_OOM_ADJ:--500}" >"/proc/$pid/oom_score_adj" 2>/dev/null
  [ -w "/proc/$$/oom_score_adj" ] && echo "${TOKULY_DEV_OOM_ADJ:--500}" >/proc/$$/oom_score_adj 2>/dev/null
  return 0
}

# A service's process vanishing is seen within a fifth of a second and everything running then is
# written to logs/deaths/<time>-<service>.txt: whoever sent the signal is often still there, in the
# command line of the agent's shell that ran it. A process one of the tools stopped (logs/kills.log
# names its PID) is not a death. Tells the main look to start the service again at once.
watched_pids() { # name pid, one per line
  local p n pid
  pid=$(postmaster_pid); [ -n "$pid" ] && echo "postgres $pid"
  for p in "$RUN"/*.pid; do
    n=${p##*/}; n=${n%.pid}
    case "$n" in mediamtx-* | api-* | web-* | metro-* | rustc-* | emulator* | keepalive*) continue ;; esac
    pid=$(cat "$p" 2>/dev/null) && [ -n "$pid" ] && echo "$n $pid"
  done
}
deathwatch() {
  local n i=0 name pid file names=''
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
      tail -20 "$LOGS/kills.log" 2>/dev/null | grep -q "pid $pid " && continue
      file="$LOGS/deaths/$(date +%F-%H%M%S)-$name.txt"
      { echo "$name pid $pid vanished at $(date '+%F %T.%N')"; echo "load $(load_now)"; echo "--- memory"; memory_report
        echo "--- processes (pid ppid session or group, age, state, command)"; process_report | cut -c1-400; } >"$file" 2>&1
      say "$name (pid $pid) vanished: everything running then is in $file"
      echo "$name" >>"$RUN/$NAME.died"
    done
  done
}

restart() { # name command...
  local name=$1 last; shift
  local now=$SECONDS
  last=$(get last_start "$name")
  if [ -n "$last" ] && [ $((now - last)) -lt "$COOLDOWN" ]; then return; fi
  put last_start "$name" "$now"
  if [ -n "$DRY" ]; then say "would start $name again: $*"; return; fi
  say "starting $name again: $*"
  if "$@" >>"$LOGS/keepalive-start.log" 2>&1 9>&-; then say "$name: start command finished ($(context))"
  else say "$name: start command FAILED, see logs/keepalive-start.log"; fi
}
# Two looks in a row without an answer (the first look after the start: one): a service that is
# merely slow under load is not restarted.
check() { # name up? command...
  local name=$1 ok=$2 failed; shift 2
  failed=$(get fails "$name"); failed=${failed:-0}
  if [ "$ok" = 1 ]; then
    [ "$failed" -ge "$need" ] && say "$name is back"
    put fails "$name" 0; return
  fi
  failed=$((failed + 1)); put fails "$name" "$failed"
  [ "$failed" = 1 ] && say "$name does not answer ($(context))"
  [ "$failed" -ge "$need" ] && restart "$name" "$@"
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

# A worktree's extra Vite or Metro server nobody is connected to: after the idle time it is stopped, so
# the one extra slot of each kind is not held by a forgotten server (dev.sh *-here-stop).
stop_idle_extras() {
  local f n args port idle
  for f in "$RUN"/web-*.pid "$RUN"/metro-*.pid; do
    [ -f "$f" ] || continue
    n=${f##*/}; n=${n%.pid}
    args=$(ps -ww -o args= -p "$(recorded_pid "$n")" 2>/dev/null) || continue
    case "$args" in *"vite dev"* | *"expo start"*) ;; *) continue ;; esac
    port=$(sed -n 's/.*--port \([0-9]*\).*/\1/p' <<<"$args")
    [ -n "$port" ] || continue
    idle=$(get extra_idle "$n"); idle=$((${idle:-0} + 15))
    [ "$(connections_to "$port")" -gt 0 ] && idle=0
    if [ "$idle" -ge $(( ${TOKULY_EXTRA_SERVER_IDLE_MIN:-30} * 60 )) ]; then
      say "${DRY:+would be }stopping $n: nobody connected to :$port for $((idle / 60)) minutes ($(context))"
      [ -n "$DRY" ] || case "$n" in web-*) "$DEV" web-here-stop "${n#web-}" ;; metro-*) "$DEV" metro-here-stop "${n#metro-}" ;; esac >>"$LOGS/keepalive-start.log" 2>&1 9>&-
      idle=0
    fi
    put extra_idle "$n" "$idle"
  done
}

say "$NAME started (pid $$) from $HERE: looks every ${INTERVAL}s, starts what stays down again after ${COOLDOWN}s ($(context))"
prev_oom=$(oom_kills); prev_big=$(big_processes)
rm -f "$RUN/$NAME.died"
deathwatch 9>&- &
trap 'kill $(jobs -p) 2>/dev/null' EXIT
tick=2 need=1
while :; do
  sleep "$INTERVAL"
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

  # A service seen going away is started again at the next look, without waiting for a second one.
  urgent=0; [ -s "$RUN/$NAME.died" ] && { urgent=1; rm -f "$RUN/$NAME.died"; }
  [ $((tick % 3)) -eq 0 ] || [ "$urgent" = 1 ] || continue
  [ "$tick" -gt 3 ] && need=2
  [ "$urgent" = 1 ] && need=1

  [ -n "$DRY" ] || protect
  stop_idle_extras
  [ $((tick % 12)) -eq 0 ] && reap_stale_browsers
  # The infrastructure: one `up` brings back whatever is down (it leaves the rest alone).
  infra_down=""
  postgres_up || infra_down="postgres"
  for s in $infra_ports; do port_open "${s#*:}" || infra_down="$infra_down ${s%%:*}"; done
  # A looked-at service that is up resets its count; any one down counts the whole group.
  if [ -n "$infra_down" ]; then check infra 0 env TOKULY_DEV_MEDIAMTX=1 TOKULY_DEV_TILES=1 P_TILES=58090 P_WEB="$P_WEB" "$INFRA" up; [ "$(get fails infra)" = 1 ] && say "infrastructure down: $infra_down"
  else check infra 1; fi

  # The servers need the infrastructure, and are left alone while someone starts them (an agent's
  # `dev.sh api`, a pull's `dev.sh metro`, or the refresh from CI).
  [ -n "$infra_down" ] && [ -z "$DRY" ] && continue
  if pgrep -f 'dev\.sh (api|web|metro)( |$)|dev-api-from-ci' >/dev/null; then continue; fi
  api_up && ok=1 || ok=0
  check api "$ok" own_session "$DEV" api
  port_open "$P_WEB" && ok=1 || ok=0
  check web "$ok" own_session "$DEV" web
  port_open 58085 && ok=1 || ok=0
  check metro "$ok" own_session "$DEV" metro
  guard_running memguard && ok=1 || ok=0
  check memguard "$ok" bash -c "'$DETACHED' '$HERE/memguard.sh' >>'$LOGS/memguard.log' 2>&1 &"
  guard_running diskguard && ok=1 || ok=0
  check diskguard "$ok" bash -c "'$DETACHED' '$HERE/diskguard.sh' >>'$LOGS/diskguard.log' 2>&1 &"
done
