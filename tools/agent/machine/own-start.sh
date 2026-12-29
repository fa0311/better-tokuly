#!/usr/bin/env bash
# Starts what is to run on after the agent that asked for it, outside the agent's processes. T3 Code ends an agent's
# command line when its turn is over, and with it (SIGKILL) every process that ever came from it, in a session of its
# own or not, unless a systemd gave the agent a unit. So keepalive.sh, which no agent's shell started, starts it:
#   . own-start.sh; start_outside <name> <log> <command…>     prints the PID; fails where no keepalive.sh takes it
# It gets the caller's directory and environment. How it ended is the last line of its log.
# Fits bash 3.2 (macOS).
#   run/start/door   the pipe keepalive.sh reads the names from (`starter`)
#   run/start/<name>.<PID>   a request, readable by this user alone and gone once it is read: the environment has secrets
OWN_START=$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)/own-start.sh
start_outside() ( # name log command…
  name=$1 log=$2; shift 2
  home=${TOKULY_DEV_HOME:-$HOME/tokuly-dev} request=
  door=$home/run/start/door
  # Somebody reads there as long as keepalive holds its lock.
  [ -p "$door" ] && ! flock -n "$home/run/keepalive.lock" true || exit 1
  umask 077
  request=$home/run/start/$name.$(sh -c 'echo $PPID')
  { printf '%s\0' "$PWD" "$log" "$#" "$@"; env -0; } >"$request"
  # Opened for both, which never waits for a reader.
  exec 3<>"$door"; echo "${request##*/}" >&3
  for _ in $(seq 100); do
    [ ! -s "$request.pid" ] || { cat "$request.pid"; rm -f "$request.pid"; exit 0; }
    sleep 0.1
  done
  # Nobody took it: it is taken back, so that nobody does later.
  rm "$request" 2>/dev/null || echo "$name: $OWN_START took the request and did not say what it started: $log" >&2
  exit 1
)
# keepalive's part: one name after the other.
starter() {
  local door=$RUN/start/door request
  mkdir -p "$RUN/start"; chmod 700 "$RUN/start"
  [ -p "$door" ] || mkfifo -m 600 "$door"
  exec 3<>"$door"
  while read -r request <&3; do
    [ -f "$RUN/start/$request" ] || continue
    "$DETACHED" bash "$OWN_START" "$RUN/start/$request" >/dev/null 2>>"$LOGS/keepalive-start.log" </dev/null &
  done
}
[ "${BASH_SOURCE[0]}" = "$0" ] || return 0

# What keepalive runs for one request: starts it, says its PID, waits for its end.
set -u
request=$1
mv "$request" "$request.taken" || exit 1 # taken back a moment ago
for name in $(compgen -e); do unset "$name"; done
{
  IFS= read -r -d '' directory; IFS= read -r -d '' log; IFS= read -r -d '' count
  command=()
  while [ "${#command[@]}" -lt "$count" ]; do IFS= read -r -d '' word; command+=("$word"); done
  # What belongs to the agent's own command line stays there. T3CODE_THREAD_ID goes along: T3 Code's list of servers
  # says by it whose this is.
  while IFS= read -r -d '' setting; do
    [[ $setting =~ ^[A-Za-z_][A-Za-z0-9_]*= ]] || continue
    case "$setting" in CLAUDE* | T3CODE_CLAUDE_CLI=* | SHLVL=* | _=*) ;; *) export "${setting?}" ;; esac
  done
} <"$request.taken"
rm -f "$request.taken"
home=${TOKULY_DEV_HOME:-$HOME/tokuly-dev}
cd "$directory" || exit 1
"${OWN_START%/*}/../../dev/detached" "${command[@]}" >"$log" 2>&1 </dev/null &
pid=$!
echo "$pid" >"$request.new" && mv "$request.new" "$request.pid"
wait "$pid"; status=$?
# The tools say themselves what they stop (dev.sh, memguard.sh).
tail -50 "$home/logs/kills.log" 2>/dev/null | grep -q "pid $pid " && exit
if [ "$status" -gt 128 ] && signal=$(kill -l "$((status - 128))" 2>/dev/null); then how="killed by the signal $signal, not by one of the machine's tools"
else how="it ended by itself, with the code $status"; fi
echo "$(date '+%F %T') this process (pid $pid) is gone: $how" >>"$log"
