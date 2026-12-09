#!/usr/bin/env bash
# Keeps the shared dev services and the guards up, and writes down what happened when one went away:
# the infrastructure (`tools/dev/infra.sh`), the dev API on :58081, the dev web server on :53000,
# memguard and diskguard. A service that stays down for two looks (about 30 s) is started again by
# the same command as after a container restart; the log says when, what, and what the machine was
# doing: the kernel's OOM killer (the cgroup's oom_kill count rose, and which large processes
# vanished with it) or something else, and the load and the memory left.
# Run it once, from the main checkout (it starts the dev servers from there):
#   setsid nohup tools/agent/machine/keepalive.sh >> $TOKULY_DEV_HOME/logs/keepalive.log 2>&1 &
# Services are also given a low OOM score (they go down last), every few looks.
#   TOKULY_KEEPALIVE_INTERVAL=5 seconds between looks, TOKULY_KEEPALIVE_COOLDOWN=120 seconds before
#   a service is started again.
set -u
HERE="$(cd "$(dirname "$(readlink -f "${BASH_SOURCE[0]}")")" && pwd)"
: "${TOKULY_DEV_HOME:=$HOME/tokuly-dev}"
export TOKULY_DEV_HOME
RUN="$TOKULY_DEV_HOME/run"; LOGS="$TOKULY_DEV_HOME/logs"
INFRA="$HERE/../../dev/infra.sh"; DEV="$HERE/dev.sh"
INTERVAL=${TOKULY_KEEPALIVE_INTERVAL:-5}
COOLDOWN=${TOKULY_KEEPALIVE_COOLDOWN:-120}
mkdir -p "$RUN" "$LOGS"
exec 9>"$RUN/keepalive.lock"
flock -n 9 || { echo "keepalive is running already"; exit 0; }

say() { echo "$(date '+%F %T') $*"; }

# One infrastructure service per line: name, port its health is judged by.
infra_ports="valkey:6379 nats:4222 rustfs:9000 clickhouse:8123 meili:7700 mailpit:8025 mediamtx:9997 livekit:7880"
port_open() { timeout 3 bash -c "exec 3<>/dev/tcp/127.0.0.1/$1" 2>/dev/null; }
postmaster_pid() { head -1 "$TOKULY_DEV_HOME/data/postgres/postmaster.pid" 2>/dev/null; }
postgres_up() { local p; p=$(postmaster_pid); [ -n "$p" ] && kill -0 "$p" 2>/dev/null && [ "$(ps -o comm= -p "$p" 2>/dev/null)" = postgres ]; }
api_up() { [ "$(curl -s -m 10 -o /dev/null -w '%{http_code}' http://127.0.0.1:58081/healthz)" = 200 ]; }
guard_up() { pgrep -f "machine/$1\.sh" >/dev/null; }

# The cgroup's count of processes the kernel's OOM killer has killed.
oom_kills() { awk '$1 == "oom_kill" {print $2}' /sys/fs/cgroup/memory.events 2>/dev/null || echo 0; }
# Large processes now ("pid comm rss_mb"), to name those that vanished when the OOM killer ran.
big_processes() { ps -eo pid=,comm=,rss= --no-headers | awk '$3 >= 300000 {printf "%s %s %d\n", $1, $2, $3 / 1024}' | sort; }
context() {
  printf 'load %s, memory left %s MB, oom_kill %s' "$(cut -d' ' -f1 /proc/loadavg)" \
    "$(awk '/^MemAvailable/ {print int($2/1024)}' /proc/meminfo)" "$(oom_kills)"
}

# Keep the services below the builds in the OOM killer's list (lowering needs no privilege).
protect() {
  local pid p
  for p in "$RUN"/*.pid; do
    case "$p" in */mediamtx-* | */api-* | */web-*) continue ;; esac
    pid=$(cat "$p" 2>/dev/null) || continue
    [ -w "/proc/$pid/oom_score_adj" ] && echo "${TOKULY_DEV_OOM_ADJ:--500}" >"/proc/$pid/oom_score_adj" 2>/dev/null
  done
  pid=$(postmaster_pid); [ -n "$pid" ] && [ -w "/proc/$pid/oom_score_adj" ] && echo "${TOKULY_DEV_OOM_ADJ:--500}" >"/proc/$pid/oom_score_adj" 2>/dev/null
  echo "${TOKULY_DEV_OOM_ADJ:--500}" >/proc/$$/oom_score_adj 2>/dev/null
  return 0
}

declare -A fails last_start
restart() { # name command...
  local name=$1; shift
  local now=$SECONDS
  if [ -n "${last_start[$name]:-}" ] && [ $((now - last_start[$name])) -lt "$COOLDOWN" ]; then return; fi
  last_start[$name]=$now
  say "starting $name again: $*"
  if "$@" >>"$LOGS/keepalive-start.log" 2>&1; then say "$name: start command finished ($(context))"
  else say "$name: start command FAILED, see logs/keepalive-start.log"; fi
}
# Two looks in a row without an answer (the first look after the start: one): a service that is
# merely slow under load is not restarted.
check() { # name up? command...
  local name=$1 ok=$2; shift 2
  if [ "$ok" = 1 ]; then
    [ "${fails[$name]:-0}" -ge "$need" ] && say "$name is back"
    fails[$name]=0; return
  fi
  fails[$name]=$(( ${fails[$name]:-0} + 1 ))
  [ "${fails[$name]}" = 1 ] && say "$name does not answer ($(context))"
  [ "${fails[$name]}" -ge "$need" ] && restart "$name" "$@"
}

say "keepalive started (pid $$) from $HERE: looks every ${INTERVAL}s, starts what stays down again after ${COOLDOWN}s ($(context))"
prev_oom=$(oom_kills); prev_big=$(big_processes); prev_pg=$(postmaster_pid)
tick=2 need=1
while :; do
  sleep "$INTERVAL"
  tick=$((tick + 1))

  # Every look: did the OOM killer run, and who vanished? Did the postmaster go away, and how?
  now_oom=$(oom_kills); now_big=$(big_processes)
  if [ "$now_oom" -gt "$prev_oom" ]; then
    gone=""
    while read -r pid name mb; do
      [ -n "$pid" ] && ! kill -0 "$pid" 2>/dev/null && gone="$gone $name($pid, $mb MB)"
    done <<<"$prev_big"
    say "OOM killer ran: oom_kill $prev_oom -> $now_oom; large processes (pid name MB) gone since the last look:${gone:- none seen} ($(context))"
  fi
  if [ -n "$prev_pg" ] && ! kill -0 "$prev_pg" 2>/dev/null && [ "$(postmaster_pid)" = "$prev_pg" ]; then
    if [ "$now_oom" -gt "$prev_oom" ]; then why="the OOM killer ran at the same time"
    else why="the OOM killer did not run: killed with a signal by a process, or crashed (last lines of logs/postgres.log below)"; fi
    say "postgres postmaster $prev_pg is gone: $why"; tail -3 "$LOGS/postgres.log" | cut -c1-200 | sed 's/^/    /'
  fi
  prev_oom=$now_oom; prev_big=$now_big; prev_pg=$(postmaster_pid)

  [ $((tick % 3)) -eq 0 ] || continue
  [ "$tick" -gt 3 ] && need=2

  protect
  # The infrastructure: one `up` brings back whatever is down (it leaves the rest alone).
  infra_down=""
  postgres_up || infra_down="postgres"
  for s in $infra_ports; do port_open "${s#*:}" || infra_down="$infra_down ${s%%:*}"; done
  # A looked-at service that is up resets its count; any one down counts the whole group.
  if [ -n "$infra_down" ]; then check infra 0 env TOKULY_DEV_MEDIAMTX=1 "$INFRA" up; [ "${fails[infra]}" = 1 ] && say "infrastructure down: $infra_down"
  else check infra 1; fi

  # The servers need the infrastructure, and are left alone while someone starts them (an agent's
  # `dev.sh api`, or the refresh from CI).
  [ -n "$infra_down" ] && continue
  if pgrep -f 'dev\.sh (api|web)( |$)|dev-api-from-ci' >/dev/null; then continue; fi
  api_up && ok=1 || ok=0
  check api "$ok" setsid -w "$DEV" api
  port_open 53000 && ok=1 || ok=0
  check web "$ok" setsid -w "$DEV" web
  guard_up memguard && ok=1 || ok=0
  check memguard "$ok" bash -c "setsid nohup '$HERE/memguard.sh' >>'$LOGS/memguard.log' 2>&1 &"
  guard_up diskguard && ok=1 || ok=0
  check diskguard "$ok" bash -c "setsid nohup '$HERE/diskguard.sh' >>'$LOGS/diskguard.log' 2>&1 &"
done
