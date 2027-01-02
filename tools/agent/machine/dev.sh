#!/usr/bin/env bash
# The development servers of this machine:
#   dev.sh api [fresh] | web | metro   starts a shared one again (:58081, :53000 or P_WEB, :58085) and waits until it answers
#   dev.sh infra                       the backing services that are down, again (`infra.sh restart <service>` ends here)
#   dev.sh stop                        stops the shared ones, and the guards with them
#   dev.sh …-here …                    a checkout's own servers, each described at its case below
# process-compose looks after the shared ones (servers.sh, process-compose.yaml) and calls `dev.sh run <name>`,
# which becomes the server. A checkout's own are started and stopped by this script, by name.
: "${TOKULY_DEV_HOME:=$HOME/tokuly-dev}"
set -euo pipefail
REPO=${TOKULY_REPO:-$(git -C "$(dirname "$(readlink -f "$0")")" rev-parse --show-toplevel)}
DETACHED=$REPO/tools/dev/detached
# shellcheck source=tools/agent/machine/emulators.sh
. "$(dirname "$(readlink -f "$0")")/emulators.sh"
# shellcheck source=tools/agent/machine/own-server.sh
. "$(dirname "$(readlink -f "$0")")/own-server.sh"
# shellcheck source=tools/agent/machine/machine.sh
. "$(dirname "$(readlink -f "$0")")/machine.sh"
# shellcheck source=tools/agent/machine/servers.sh
. "$(dirname "$(readlink -f "$0")")/servers.sh"
# shellcheck source=tools/agent/machine/served.sh
. "$(dirname "$(readlink -f "$0")")/served.sh"
# shellcheck source=tools/agent/machine/own-start.sh
. "$(dirname "$(readlink -f "$0")")/own-start.sh"
# macOS: Homebrew's ffmpeg has no WebP encoder and its ffmpeg-full is not linked. The API takes the first
# one on its PATH, so it comes first here, whatever the shell that starts it has.
[ -x /opt/homebrew/opt/ffmpeg-full/bin/ffmpeg ] && PATH=/opt/homebrew/opt/ffmpeg-full/bin:$PATH
RUN=${TOKULY_DEV_HOME:-$HOME/tokuly-dev}/run; LOGS=${TOKULY_DEV_HOME:-$HOME/tokuly-dev}/logs
# Where the web servers fetch the media of the API at port $1 from: the object store infra.sh runs, on
# whatever port it has here.
media_url() { echo "$("$REPO/tools/dev/infra.sh" env | sed -n 's/^export TOKULY_S3_ENDPOINT="\(.*\)"$/\1/p')/$(own_media_bucket "$1")"; }
# The name a pair of servers of your own (`api-here`, `web-build-here`, `web-here`) is opened under:
# `localhost`, or what TOKULY_DEV_HOST says in any alphabet. Every name under `.localhost` is this machine
# (RFC 6761, section 6.3) and a secure context, with no hosts file: `TOKULY_DEV_HOST=とくりー.ゆき.localhost`
# is Tokuly under a Japanese name. Written as the wire has it (`xn--…`), as an Origin is.
DEV_HOST=$(node -p 'new URL(`http://${process.argv[1]}`).hostname' "${TOKULY_DEV_HOST:-localhost}")
# The addresses the API at port $1 hands browsers, for the web server's Content-Security-Policy.
browser_addresses() {
  eval "$("$REPO/tools/dev/infra.sh" env | grep -E 'TOKULY_(S3_PUBLIC_ENDPOINT|LIVEKIT_PUBLIC_URL|LIVE_(WHIP|WHEP|HLS)_URL)=')"
  export TOKULY_S3_PUBLIC_ENDPOINT TOKULY_LIVEKIT_PUBLIC_URL TOKULY_LIVE_WHIP_URL TOKULY_LIVE_WHEP_URL TOKULY_LIVE_HLS_URL
  if [ "$1" = 58081 ]; then
    export TOKULY_RT_PUBLIC_WT_URL=https://127.0.0.1:54433/rt TOKULY_RT_PUBLIC_WS_URL=ws://localhost:58082/rt/ws
    # The shared API links media on its public URL, the shared web's origin (which answers with
    # CORS headers: infra.sh); a pair's API (`api-here`) links them on the page's own origin.
    export TOKULY_MEDIA_URL=http://localhost:$P_WEB/media
    # A store started by an older infra.sh sends none: Lottie stamps then stay empty here.
    curl -sI -H 'Origin: http://localhost' "$(media_url 58081)/" | grep -qi '^access-control-allow-origin' ||
      echo "the object store answers without CORS headers: restart it with this checkout's tools/dev/infra.sh" >&2
  else
    export TOKULY_RT_PUBLIC_WT_URL="https://127.0.0.1:$(($1 + 2))/rt" TOKULY_RT_PUBLIC_WS_URL="ws://$DEV_HOST:$(($1 + 1))/rt/ws"
    [ -z "${TOKULY_LIVE_WHIP_URL:-}" ] || pair_media_urls "$1"
  fi
}
# The media server of the API at port $1 (`api-here`) on <port>+3 to <port>+9. MediaMTX asks one API
# whether a stream may be published, and an API kicks every publisher it does not know: on the
# shared media server a second API's streams are refused, and it kicks the first one's.
pair_media_urls() {
  export TOKULY_LIVE_HLS_URL="http://127.0.0.1:$(($1 + 3))" TOKULY_LIVE_WHIP_URL="http://127.0.0.1:$(($1 + 4))"
  export TOKULY_LIVE_WHEP_URL="$TOKULY_LIVE_WHIP_URL" TOKULY_MEDIAMTX_API_URL="http://127.0.0.1:$(($1 + 6))"
  export TOKULY_LIVE_RTMP_URL="rtmp://127.0.0.1:$(($1 + 8))"
  export TOKULY_LIVE_SRT_URL="srt://127.0.0.1:$(($1 + 9))"
}
pair_mediamtx() { # name port
  local recordings="${TOKULY_DEV_HOME:-$HOME/tokuly-dev}/data/mediamtx-$1/recordings"
  stop_one "mediamtx-$1"; pair_media_urls "$2"; mkdir -p "$recordings"
  export TOKULY_LIVE_RECORDINGS_DIR="$recordings"
  MTX_AUTHHTTPADDRESS="http://mediamtx:$TOKULY_LIVE_HOOK_SECRET@127.0.0.1:$2/hooks/live/auth" \
    MTX_HLSCDNSECRET="$TOKULY_LIVE_HOOK_SECRET" \
    MTX_HLSADDRESS="127.0.0.1:$(($2 + 3))" MTX_WEBRTCADDRESS="127.0.0.1:$(($2 + 4))" \
    MTX_WEBRTCLOCALUDPADDRESS="127.0.0.1:$(($2 + 5))" MTX_APIADDRESS="127.0.0.1:$(($2 + 6))" \
    MTX_RTMPADDRESS="127.0.0.1:$(($2 + 8))" \
    MTX_SRTADDRESS="127.0.0.1:$(($2 + 9))" MTX_PATHDEFAULTS_RECORDPATH="$recordings/%path/%s-%f" \
    start_own "mediamtx-$1" "${TOKULY_DEV_HOME:-$HOME/tokuly-dev}/bin/mediamtx" "$REPO/infra/mediamtx/mediamtx.yml"
}
# From here to `trap - TERM INT HUP` this only waits: stopped with a signal, it ends the child it waits with, which
# would keep its place in the queue, and says last that nothing was started.
ends_its_wait() { # what is said
  trap 'kill "${!:-}" 2>/dev/null || true; echo "'"$1"'" >&2; exit 143' TERM INT HUP
}
# One production web build at a time on the machine: each takes about a gigabyte and every core for
# a minute, and overlapping ones slowed every agent's tests. Waits for the one running; who holds
# it is in run/web-build.holder.
build_gate() { # log, command...
  local status=0 log=$1; shift
  ends_its_wait "web build: stopped while it waited: nothing was built"
  exec 8>"$RUN/web-build.lock"
  flock -n 8 || { echo "web build: waiting for $(cat "$RUN/web-build.holder" 2>/dev/null)" >&2; flock 8 & wait "$!"; }
  wait_for_room web-build
  trap - TERM INT HUP
  echo "pid=$$ since=$(date '+%F %T') worktree=$(pwd)" >"$RUN/web-build.holder"
  "$@" >"$log" 2>&1 8>&- || status=$?
  exec 8>&-
  return $status
}
# Extra development servers of a kind (`web-here`'s Vite, `metro-here`'s Metro) besides the
# shared one: each is 1.5 GB or more, and five agents each running their own filled the container's
# memory. So there is one extra Vite, whose next one waits for it to stop (`web-here-stop`), and one extra
# Metro for each emulator the machine may run. A Metro is started by who holds an emulator, so where all places are
# taken one of them serves no hold, or this one's: it makes way. The shared server is never counted.
# Stopped while it waits (a time limit), it says last that nothing was started.
extra_server_gate() { # kind (web | metro), name: waits, then holds the lock while the caller starts it
  local kind=$1 name=$2 f pid others limit=1 said=
  [ "$kind" = metro ] && limit=$(emulator_count)
  ends_its_wait "$kind-here: stopped while it waited: $kind-$name was NOT started"
  exec 7>"$RUN/$kind-here.lock"
  # `wait` ends at once with a signal, which a command in the foreground holds up.
  flock -n 7 || { echo "$kind-here: another one waits for its turn already; waiting behind it" >&2; flock 7 & wait "$!"; }
  while :; do
    others=()
    for f in "$RUN/$kind"-*.pid; do
      [ -f "$f" ] || continue
      n=${f##*/"$kind"-}; n=${n%.pid}
      case "$n" in "$name" | build | *.*) continue ;; esac
      pid=$(cat "$f" 2>/dev/null) || continue
      kill -0 "$pid" 2>/dev/null && ps -o args= -p "$pid" | grep -qE 'vite dev|expo start' && others+=("$n")
    done
    [ ${#others[@]} -lt "$limit" ] && break
    [ "$kind" != metro ] || ! metro_makes_way "${others[@]}" || continue
    [ -n "$said" ] || echo "$kind-here: $limit extra $kind allowed here, and running: ${others[*]}; waiting for one to stop ($kind-here-stop <name>)" >&2
    said=1; sleep 10 7>&- & wait "$!"
  done
  wait_for_room "$([ "$kind" = metro ] && echo metro || echo vite)"
  trap - TERM INT HUP
}
# Stops the first of these Metros that serves no emulator somebody holds, or the hold this one is for.
metro_makes_way() { # <name…>
  local name
  for name; do
    ! metro_needed "$name" "$(metro_port "$(cat "$RUN/metro-$name.pid")")" ||
      [ "$(cat "$(metro_hold "$name")" 2>/dev/null)" = "$(my_hold)" ] || continue
    echo "metro-here: metro-$name serves no emulator that is held and makes way" >&2
    stop_here "metro-$name"; return
  done
  return 1
}
# What Metro serves, for whether one that runs still does: the checkout as it is, and the server the app is to talk to.
metro_content() { # <port>
  { echo "$1 ${TOKULY_DEV_APP_SERVER:-}"; git rev-parse HEAD; git diff HEAD; git ls-files -o --exclude-standard "$(git rev-parse --show-toplevel)" | while read -r file; do cksum "$file"; done; } | cksum
}
# What Metro for the checkout $1 runs with, from its directory: it talks to the shared web server on :$P_WEB
# (Metro puts the address into the bundle). It serves the checkout as it was at the start: a Metro
# that follows the files (`--watch` as $2) reloads the running app at every edit, pull or generated
# file, and a Maestro flow then finds itself back on the first screen. `CI` is Expo's own switch for it.
# The bundle is whole: by itself Metro leaves out what the app imports later, and the app asks for it then, of a Metro
# that may be of another commit by now.
metro_settings() {
  if [ "${2:-}" = --watch ]; then unset CI; else export CI=1; fi
  cd "$1/apps/mobile"; pnpm run --silent generated >/dev/null
  export EXPO_NO_METRO_LAZY=1
  export EXPO_PUBLIC_TOKULY_URL=${TOKULY_DEV_APP_SERVER:-http://localhost:$P_WEB} EXPO_PUBLIC_TOUCH_LOG=1 EXPO_PUBLIC_HIDE_LOGBOX=1
}
# Expo rewrites the tracked tsconfig.json when it starts; the checkout $1 stays clean. Waits until the log $2
# says, after its first $3 bytes, that Metro is up.
keep_tsconfig() {
  for _ in $(seq 60); do tail -c "+$(($3 + 1))" "$2" 2>/dev/null | grep -q 'Logs for your project' && break; sleep 1; done
  git -C "$1" checkout -q -- apps/mobile/tsconfig.json || true
}
# What Vite for the API at port $1 runs with, from the web's directory of the checkout $2.
vite_settings() {
  cd "$2/apps/web"; browser_addresses "$1"
  TOKULY_DEV_MEDIA_URL=$(media_url "$1")
  export TOKULY_DEV_MEDIA_URL TOKULY_DEV_API_URL=http://127.0.0.1:$1 TOKULY_DEV_TILES_URL=http://127.0.0.1:58090
}
# The tokuly.toml a Compose deployment starts with, so the browser tests meet the same settings.
first_config() { "$REPO/tools/init-env.sh" --config "$RUN/tokuly-$1.toml"; export TOKULY_CONFIG="$RUN/tokuly-$1.toml"; }
# A binary built before the checkout's last backend or proto commit tests an API the checkout no longer has.
not_older_than_checkout() {
  local changed; changed=$(git log -1 --format=%ct -- "$(git rev-parse --show-toplevel)"/{backend,proto})
  [ "$(mtime "$1")" -ge "$changed" ] || {
    echo "$1 is older than this checkout's last backend change ($(git log -1 --format='%h %s' -- "$(git rev-parse --show-toplevel)"/{backend,proto})); build it from this checkout"
    exit 1
  }
}
# The time of a file says nothing about what it was built from: a binary built today from an older tree passes the
# line above. So the server just started as <name> at <port> is asked: every answer has the version of its API. One
# of an older version than the checkout's is stopped again, since every client built here is refused by it.
answers_as_checkout() { # <name> <port>
  local want have
  want=$(cat "$(git rev-parse --show-toplevel)/proto/VERSION")
  have=$(api_version_at "$2" "$(cat "$RUN/api-$1.pid")") || {
    echo "$TOKULY_BIN did not start: $LOGS/api-$1.log (where that names a migration, the database is of another branch: start it with \`fresh\`)" >&2; exit 1
  }
  older_version "$have" "$want" || return 0
  stop_one "api-$1"
  echo "$TOKULY_BIN is of API $have, this checkout's (proto/VERSION) is $want: build it from this checkout. Nothing was left running" >&2
  exit 1
}
# The generated API client is not in git: after a pull it can be an older API's, and the server then refuses
# the page by its version.
client_matches() {
  local top want have
  top=$(git rev-parse --show-toplevel); want=$(cat "$top/proto/VERSION")
  have=$(sed -n 's/^export const API_VERSION = "\(.*\)";$/\1/p' "$top/packages/api/src/gen/version.ts" 2>/dev/null || true)
  [ "$have" = "$want" ] || {
    echo "the generated API client is ${have:-not there}, this checkout's API is $want: pnpm --filter @tokuly/api run generate" >&2; exit 1
  }
}
# Which server the app of a checkout's own Metro will talk to, and what the shared one has to answer for it:
# this checkout's API version or a later one of the same major (docs/develop/proto.md, "The API's version"), or the app
# stops at the screen that asks for an update.
app_server() {
  local server=${TOKULY_DEV_APP_SERVER:-http://localhost:$P_WEB} want have
  server=${server%/}
  case "$server" in "http://localhost:$P_WEB" | "http://127.0.0.1:$P_WEB") ;;
    *) echo "metro-here: the app will talk to $server"; return ;;
  esac
  echo "metro-here: the app will talk to the shared server, $server (another one: TOKULY_DEV_APP_SERVER=<origin>)"
  want=$(cat "$(git rev-parse --show-toplevel)/proto/VERSION")
  have=$(curl -s -m 10 -o /dev/null -w '%header{tokuly-api-version}' "$server/api/" || true)
  [ "${have%%.*}" = "${want%%.*}" ] && ! older_version "$have" "$want" || {
    echo "metro-here: the shared server's API is ${have:-not answering}, this checkout's is $want: start a server of your own (api-here, web-build-here) and name it in TOKULY_DEV_APP_SERVER" >&2; exit 1
  }
}
# The start time of a process, to tell it from a later one that got its PID.
started_at() { LC_ALL=C ps -o lstart= -p "$1" 2>/dev/null | tr -s ' '; }
# Remember what was just started in the background under <name> (its PID is $!, or $2): the pid file, and
# the start time `stop_one` checks the PID against.
record_pid() {
  local pid=${2:-$!}
  echo "$pid" >"$RUN/$1.pid"; started_at "$pid" >"$RUN/$1.start"
  if [ -w "/proc/$pid/oom_score_adj" ]; then echo "${TOKULY_DEV_OOM_ADJ:--500}" >"/proc/$pid/oom_score_adj" 2>/dev/null || true; fi
}
# Starts a checkout's own server under <name>, with this shell's directory and environment, and its log beside it.
# Under the lock `end_start` takes: whoever stops the name finds the start under way or the server it made, never neither.
start_own() { # <name> <command…>
  local name=$1 pid; shift
  exec 6>"$RUN/names.lock"; flock 6
  pid=$(start_outside "$name" "$LOGS/$name.log" "$@") || {
    "$DETACHED" "$@" >"$LOGS/$name.log" 2>&1 </dev/null & pid=$!
    [ -S "${XDG_RUNTIME_DIR:-/run/user/$(id -u)}/systemd/private" ] ||
      echo "dev.sh: no keepalive.sh to start $name (keepalive.sh --start): where an agent runs this, the server ends with the agent's turn" >&2
  }
  record_pid "$name" "$pid"; rm -f "$RUN/$name.starting"
  exec 6>&-
}
# A start takes minutes where it builds or waits for its turn, and its server is there only at the end: until then
# run/<name>.starting has the process that will start it (`claim`). Ends that one with what it runs, so that no server
# comes up after its stop, or beside the one of a later start. Under run/names.lock.
end_start() { # <name>
  local pid child children
  if pid=$(own_starting "$1"); then
    echo "$(date '+%F %T') dev.sh stop $1: pid $pid, which was about to start it, asked by pid $PPID ($(ps -o args= -p "$PPID" 2>/dev/null | cut -c1-100))" >>"$LOGS/kills.log"
    echo "$1: the start under way (pid $pid) is ended" >&2
    children=$(pgrep -P "$pid" || true)
    kill "$pid" 2>/dev/null || true
    for child in $children; do kill_tree "$child" || true; done
    for _ in $(seq 25); do kill -0 "$pid" 2>/dev/null || break; sleep 0.2; done
    ! kill -0 "$pid" 2>/dev/null || kill_tree "$pid" || true
  fi
  rm -f "$RUN/$1.starting"
}
# Says that the server just started under <name> answers at its port: whoever reads what this script wrote then does
# not go on waiting for a server that is up. One that ended, or is silent for a minute, is said as well.
say_up() { # <name> <port>
  local pid; pid=$(cat "$RUN/$1.pid")
  for _ in $(seq 120); do
    kill -0 "$pid" 2>/dev/null || { echo "$1: ended as it started: $LOGS/$1.log" >&2; return 1; }
    ! "$REPO/tools/dev/port-open" "$2" || { echo "$1: up at http://localhost:$2"; return 0; }
    sleep 0.5
  done
  echo "$1: started, but nothing answers at port $2 after a minute: $LOGS/$1.log" >&2; return 1
}
# Stops what this script started under <name>, only if the PID in the file still is that process
# (a PID is reused: a stale file must not take down a stranger). Every kill is logged with who asked.
# `detached` made it the leader of a process group, and the whole group is stopped: a server started
# through `pnpm exec` is a child or grandchild, and not every pnpm passes the signal on. Returns when
# the group is gone, so that the next server finds the port free.
stop_one() {
  local pid started group asked
  [ -f "$RUN/$1.pid" ] || return 0
  pid=$(cat "$RUN/$1.pid"); started=$(cat "$RUN/$1.start" 2>/dev/null || true)
  if kill -0 "$pid" 2>/dev/null; then
    if [ -n "$started" ] && [ "$(started_at "$pid")" != "$started" ]; then
      echo "$(date '+%F %T') dev.sh stop $1: pid $pid is $(ps -o args= -p "$pid" | cut -c1-100), not what was started: left alone" >>"$LOGS/kills.log"
    else
      asked="asked by pid $PPID ($(ps -o args= -p "$PPID" 2>/dev/null | cut -c1-100))"
      echo "$(date '+%F %T') dev.sh stop $1: pid $pid ($(ps -o args= -p "$pid" | cut -c1-100)), $asked" >>"$LOGS/kills.log"
      group=$pid
      [ "$(ps -o pgid= -p "$pid" | tr -d ' ')" = "$pid" ] && group=-$pid
      kill -- "$group" 2>/dev/null || true
      for _ in $(seq 75); do kill -0 -- "$group" 2>/dev/null || break; sleep 0.2; done
      if kill -0 -- "$group" 2>/dev/null; then
        echo "$(date '+%F %T') dev.sh stop $1: pid $pid did not end in 15 seconds: killed" >>"$LOGS/kills.log"
        kill -KILL -- "$group" 2>/dev/null || true
      fi
      # A checkout's server has it in its own log too, where whoever finds it gone looks: after its own last words.
      case "$1" in *-*) echo "$(date '+%F %T') dev.sh stopped this server (pid $pid), $asked" >>"$LOGS/$1.log" ;; esac
    fi
  fi
  rm -f "$RUN/$1.pid" "$RUN/$1.start" "$RUN/$1.hold" "$RUN/$1.content"
}
# The emulators' forwards (`adb reverse`) to the ports the server <name> listens on, as "<serial> <from> <to>",
# taken away: once the port is closed, the app's next connection to it can hang adb for every agent (WSL's
# mirrored networking). They are this server's alone, so nobody's lock is waited for: the program beside
# `emulator-lock` is called. Not when no adb server runs, which a call would start, and for ten seconds at
# most, should adb hang already.
take_forwards() { # <name>
  local adb=${ANDROID_HOME:-${TOKULY_DEV_HOME:-$HOME/tokuly-dev}/android}/platform-tools/adb.real root serial from to pid
  root=$(cat "$RUN/$1.pid" 2>/dev/null) && [ -x "$adb" ] && [ -n "$(listeners 5037)" ] || return 0
  soon() { perl -e 'alarm shift; exec @ARGV' 10 "$adb" "$@" 2>/dev/null </dev/null | tr -d '\r'; }
  soon devices | awk '$1 ~ /^emulator-/ && $2 == "device" { print $1 }' | while read -r serial; do
    # A line for each, `<host> tcp:<port of the device> tcp:<port here>`, and an empty one.
    soon -s "$serial" reverse --list | grep -E ' tcp:[0-9]+$' | while read -r _ from to; do
      for pid in $(listeners "${to#tcp:}"); do
        started_by "$pid" "$root" || continue
        soon -s "$serial" reverse --remove "$from"
        echo "$serial $from $to"
        break
      done
    done
  done || true
}
# The processes that listen on a port of this machine.
listeners() { # <port>
  if command -v ss >/dev/null; then ss -Hltnp "sport = :$1" | grep -o 'pid=[0-9]*' | cut -d= -f2; else lsof -tnP -iTCP:"$1" -sTCP:LISTEN; fi | sort -u || true
}
# The app would get another checkout's JavaScript from a Metro that stands at the port already: refused, in words that
# say whose it is.
port_is_free_or_mine() { # <port>
  local mine pid dir owner
  mine=$(git rev-parse --show-toplevel)
  for pid in $(listeners "$1"); do
    dir=$(working_dir "$pid") || continue
    [ -n "$dir" ] && owner=$(git -C "$dir" rev-parse --show-toplevel 2>/dev/null) || continue
    [ "$owner" != "$mine" ] || continue
    echo "metro-here: :$1 is taken by pid $pid, a server of $owner, and not of this checkout, $mine: name another port" >&2
    exit 1
  done
}
# Stops an extra server for good: its forwards first.
stop_here() { # <name>
  local taken
  exec 6>"$RUN/names.lock"; flock 6; end_start "$1"; exec 6>&-
  taken=$(take_forwards "$1")
  [ -z "$taken" ] || echo "adb reverse taken away: ${taken//$'\n'/, }"
  stop_one "$1"
}
# The name of a pair or an extra server belongs to the checkout that started it: its PID file, log,
# settings and database carry the name, so a second checkout that picked the same one would stop the
# first one's server and take its database. Refused while a server of that name runs for another checkout.
claim() { # <api | web | metro> <name>
  local kind=$1 mine owner running; shift
  own_name_free "$1" || exit 2
  mine=$(git rev-parse --show-toplevel)
  exec 6>"$RUN/names.lock"; flock 6
  owner=$(cat "$RUN/$1.checkout" 2>/dev/null || true); running=$(own_running "$1")
  if [ -n "$running" ] && [ -n "$owner" ] && [ "$owner" != "$mine" ]; then
    echo "dev.sh: the name $1 is in use by $owner (${running//$'\n'/ }); take your checkout's: $("$REPO/tools/agent/scratch.sh" name)" >&2
    exit 1
  fi
  echo "$mine" >"$RUN/$1.checkout"
  end_start "$kind-$1"
  echo "$$ $(started_at "$$")" >"$RUN/$kind-$1.starting"
  exec 6>&-
}
# Becomes the shared server <name>: process-compose calls this at every start.
run_shared() {
  local from tree
  unset HTTPS_PROXY # servers.sh, servers_launch
  ulimit -n 65536 2>/dev/null || true
  # One of before is still there when process-compose itself was killed, or when an older dev.sh started it.
  case "$1" in
    # The media servers ask the shared API who may publish. On infra.sh's own port for it (8081) this box
    # has a stranger that says 200 to everything, so that every key was let in.
    infra) P_API=58081 exec "$REPO/tools/dev/infra.sh" up ;;
    memguard | diskguard) for from in $(guard_pids "$1"); do kill_tree "$from"; done; exec "$SERVERS_DIR/$1.sh" ;;
    api | web | metro) stop_one "$1"; record_pid "$1" $$
      tree=$REPO
      if [ "$1" != api ]; then
        # As it is: one that ended while a pull waits for a flow comes back with what the flow began with.
        tree=$(served_tree "$1")
        [ -e "$tree/.git" ] || serve_commit "$1" "$REPO" "$(commit_to_serve "$(main_checkout "$REPO")")"
      fi
      # pull-main.sh compares it with main; Metro's door says it itself, once it is so.
      if [ "$1" = metro ]; then echo "$(git -C "$tree" rev-parse HEAD) $tree" >"$RUN/metro.next"
      else git -C "$tree" rev-parse HEAD >"$RUN/$1.of"; fi ;;
    *) echo "dev.sh run: no shared server $1" >&2; exit 2 ;;
  esac
  # Vite and Expo without pnpm between: the process that is waited for is the one that has the port.
  case "$1" in
    api) api_settings; exec "$TOKULY_DEV_HOME/target/main/debug/tokuly" all ;;
    web) vite_settings 58081 "$tree"; exec node_modules/.bin/vite dev --port "$P_WEB" --strictPort --host 127.0.0.1 ;;
    # The app's debug build (an Android dev client, android/builds/tokuly-debug-*.apk) loads its
    # JavaScript from here, over `adb reverse tcp:58085`.
    metro) exec "$SERVERS_DIR/metro-door.mjs" ;;
  esac
}
# Makes a database that is not there yet.
database_there() { # <admin url> <name>
  psql "$1" -qAtc "SELECT 1 FROM pg_database WHERE datname='$2'" | grep -q 1 || psql "$1" -qc "CREATE DATABASE $2" >/dev/null
}
# What the shared API runs with: the database `tokuly_dev`, made when it is not there.
api_settings() {
  local admin_url
  eval "$("$REPO/tools/dev/infra.sh" env)"; admin_url=$TOKULY_DATABASE_URL
  database_there "$admin_url" tokuly_dev
  export TOKULY_DATABASE_URL="${admin_url%/*}/tokuly_dev"
  first_config dev
  export TOKULY_PUBLIC_URL=http://localhost:$P_WEB TOKULY_API_LISTEN=127.0.0.1:58081
  # The account with this handle becomes admin when it signs up (used by the browser tests).
  # Browser tests sign up many accounts from one address.
  export TOKULY_ADMIN_USER=e2e-admin@e2e.tokuly.test TOKULY_RATE_LIMITS=false TOKULY_QUEST_CLOCK_BADGES=false TOKULY_CHAT_E2EE_ENABLED=true TOKULY_NEWS_ALLOW_LOOPBACK=true TOKULY_DEV_MINI_APP_ALLOW_LOOPBACK=true TOKULY_DEV_WEBHOOK_ALLOW_PRIVATE=true TOKULY_NEWS_FEEDS=https://feeds.tokuly-e2e.example.com/news.xml
  export TOKULY_RT_WS_LISTEN=127.0.0.1:58082 TOKULY_RT_WT_LISTEN=0.0.0.0:54433
  export TOKULY_RT_PUBLIC_WT_URL=https://127.0.0.1:54433/rt TOKULY_RT_PUBLIC_WS_URL=ws://localhost:58082/rt/ws
  # Web engineers in their own checkouts run dev servers on 53010-53039 against this API.
  TOKULY_RT_ALLOWED_ORIGINS="$(for p in $(seq 53010 53039); do printf 'http://localhost:%s,' "$p"; done | sed 's/,$//')"
  export TOKULY_RT_ALLOWED_ORIGINS
}
# Stops a shared server until it is started again; who asked is in logs/kills.log.
stop_shared() { # name
  local pid
  servers_running && server_kept "$1" || return 0
  pid=$(cat "$RUN/$1.pid" 2>/dev/null || true)
  echo "$(date '+%F %T') dev.sh stop $1: pid $pid , asked by pid $PPID ($(ps -o args= -p "$PPID" 2>/dev/null | cut -c1-100))" >>"$LOGS/kills.log"
  servers_ask process stop "$1" >/dev/null
}
# Starts a shared server again, or for the first time, and waits until it answers.
restart_shared() { # name
  local state restarts port log=$LOGS/$1.log
  case "$1" in api) port=58081 log=$LOGS/tokuly.log ;; web) port=$P_WEB ;; metro) port=58085 ;; esac
  # The second for one that process-compose does not know: it was killed itself.
  stop_shared "$1"; stop_one "$1"
  # What answers there now would pass for the server.
  ! "$SERVERS_DIR/../../dev/port-open" "$port" || { echo "dev.sh: another program has port $port, the shared $1 stays down" >&2; exit 1; }
  # The count goes on over a stop: one more than now is a start that failed.
  state=$(server_state "$1"); restarts=${state##* }
  servers_start "$1" || { echo "dev.sh: process-compose did not take $1: $LOGS/process-compose.log" >&2; exit 1; }
  for _ in $(seq 300); do
    state=$(server_state "$1")
    case "$state" in *" Ready "*) return ;; '') break ;; esac
    [ "${state##* }" -le "${restarts:-0}" ] || break
    sleep 1
  done
  echo "dev.sh: the shared $1 did not start (${state:-no answer from process-compose}): $log" >&2; exit 1
}
case "${1:-}" in
  api)
    # `dev.sh api fresh` recreates the database; plain `dev.sh api` keeps it and only applies new migrations,
    # so running browser tests survive a restart.
    if [ "${2:-}" = fresh ]; then
      stop_shared api
      eval "$("$REPO/tools/dev/infra.sh" env)"
      psql "$TOKULY_DATABASE_URL" -qc 'DROP DATABASE IF EXISTS tokuly_dev WITH (FORCE)' >/dev/null
    fi
    restart_shared api ;;
  # They serve main as far as the API in place goes, each from a tree of its own (served.sh);
  # tools/agent/pull-main.sh calls this when nobody uses the one that runs.
  web | metro)
    main=$(main_checkout "$REPO")
    serve_commit "$1" "$main" "$(commit_to_serve "$main")"
    restart_shared "$1" ;;
  infra)
    # Started by process-compose, not from this shell: what an agent's shell starts ends with the agent's turn,
    # detached or not, where no systemd gives it a scope of its own (a container).
    # Stopped and started, not `process restart`, which waits its ten seconds first. Stopping it stops no service.
    ! servers_running || servers_ask process stop infra >/dev/null 2>&1 || true
    servers_start infra
    for _ in $(seq 60); do
      sleep 1
      case "$(server_state infra)" in *" Ready "*) exit 0 ;; esac
    done
    echo "dev.sh: the backing services do not all answer: $LOGS/infra.log" >&2; exit 1 ;;
  stop) servers_end ;;
  run) run_shared "${2:?name}" ;;
  # One of the two Metros behind the shared one's door (metro-door.mjs calls this and nobody else): the app's addresses
  # are the door's.
  metro-at)
    [ "${4:-}" != beside ] || wait_for_room metro
    metro_settings "${2:?tree}"; export EXPO_PACKAGER_PROXY_URL=http://localhost:${TOKULY_METRO_PORT:-58085}
    keep_tsconfig "$2" "$LOGS/metro.log" "$(wc -c 2>/dev/null <"$LOGS/metro.log" || echo 0)" >/dev/null 2>&1 &
    exec node_modules/.bin/expo start --dev-client --port "${3:?port}" --host localhost ;;
  metro-here)
    # Metro for this worktree's JavaScript besides the shared one, for who holds an emulator. `android.sh use --metro <port>
    # <command…>` calls it (with `--keep`: one that serves this checkout as it is goes on); inside of the command:
    #   dev.sh metro-here <name> <port> [--watch]      stop: metro-here-stop <name>
    # Run it again to serve what changed since; `--watch` follows every edit instead, for writing a
    # screen with the app open, and is not for Maestro flows. TOKULY_DEV_APP_SERVER=<origin>: the
    # address the app starts at instead of the shared web server's, which has to be of this checkout's API.
    name=${2:?name}; port=${3:?port}; watch=${4:-}
    case "$watch" in "" | --watch | --keep) ;; *) echo "dev.sh metro-here <name> <port> [--watch]" >&2; exit 2 ;; esac
    [ "${TOKULY_EMULATOR_LOCK:-}" = held ] || {
      echo "metro-here: a Metro's place comes with an emulator, so that nobody has one of the two and waits for the other: tools/agent/android.sh use --metro $port <command…>" >&2; exit 2
    }
    claim metro "$name"
    content=$(metro_content "$port")
    if [ "$watch" = --keep ] && [ -n "$(recorded_pid "metro-$name")" ] && [ "$(cat "$RUN/metro-$name.content" 2>/dev/null)" = "$content" ] &&
      "$REPO/tools/dev/port-open" "$port"; then metro_serves_me "$name"; exit 0; fi
    port_is_free_or_mine "$port"; app_server
    taken=$(take_forwards "metro-$name")
    stop_one "metro-$name"
    extra_server_gate metro "$name"
    top=$(git rev-parse --show-toplevel); metro_settings "$top" "$watch"
    start_own "metro-$name" pnpm exec expo start --dev-client --port "$port" --host localhost
    metro_serves_me "$name"
    if [ "$watch" = --watch ]; then rm -f "$RUN/metro-$name.content"; else echo "$content" >"$RUN/metro-$name.content"; fi
    keep_tsconfig "$top" "$LOGS/metro-$name.log" 0
    # Whoever had the app on it before goes on with the new one; not on another port than the one they had.
    while read -r serial from to; do
      [ "$to" = "tcp:$port" ] && "$REPO/tools/dev/port-open" "$port" || continue
      "${ANDROID_HOME:-${TOKULY_DEV_HOME:-$HOME/tokuly-dev}/android}/platform-tools/adb.real" -s "$serial" reverse "$from" "$to" >/dev/null
    done <<<"$taken" ;;
  # Before `android.sh use --metro` waits for an emulator: whether its port is another checkout's, and whether the
  # server the app would talk to fits this one.
  metro-fits) port_is_free_or_mine "${2:?port}"; app_server ;;
  metro-here-stop) stop_here "metro-${2:?name}" ;;
  api-here)
    # A complete, separate backend for the checkout you are in: its own database, cache, event
    # streams, analytics database, search indexes and buckets (own-server.sh), so it can run next to the
    # shared API. `api-here-stop <name> --drop` removes all of it.
    #   TOKULY_BIN=<your build>/debug/tokuly dev.sh api-here <name> <api port> <web port> [fresh]
    # Listens on <api port> (API), <api port>+1 (realtime WebSocket), <api port>+2 (WebTransport);
    # while the shared MediaMTX runs, the pair gets its own on <api port>+3 to +9 (`pair_mediamtx`).
    # LiveKit is the shared one, whose webhooks go to the shared API: this one looks at its rooms every 20 seconds.
    # As with the shared API, a start keeps the database and applies the new migrations; `fresh` recreates it, which
    # one with the migrations of another branch needs. logs: $TOKULY_DEV_HOME/logs/api-<name>.log
    name=${2:?name}; port=${3:?api port}; webport=${4:?web port}
    case "${5:-}" in '' | fresh) ;; *) echo "usage: dev.sh api-here <name> <api port> <web port> [fresh]" >&2; exit 2 ;; esac
    claim api "$name"
    [ -n "${TOKULY_BIN:-}" ] || { echo "set TOKULY_BIN to the tokuly binary of your build"; exit 1; }
    not_older_than_checkout "$TOKULY_BIN"
    stop_one "api-$name"
    eval "$("$REPO/tools/dev/infra.sh" env)"
    ADMIN_URL="$TOKULY_DATABASE_URL"; own_places "$name"; db=$OWN_DB; own_record "$name" "$port" "$webport"
    [ -z "${5:-}" ] || psql "$ADMIN_URL" -qc "DROP DATABASE IF EXISTS $db WITH (FORCE)" >/dev/null
    database_there "$ADMIN_URL" "$db"
    curl -fsS "$TOKULY_CLICKHOUSE_URL/" --user "$TOKULY_CLICKHOUSE_USER:$TOKULY_CLICKHOUSE_PASSWORD" \
      --data-binary "CREATE DATABASE IF NOT EXISTS $db" >/dev/null
    export TOKULY_DATABASE_URL="${ADMIN_URL%/*}/$db" TOKULY_CLICKHOUSE_DATABASE="$db"
    first_config "$name"
    export TOKULY_VALKEY_URL="${TOKULY_VALKEY_URL%/}/$OWN_VALKEY"
    export TOKULY_NATS_PREFIX="$OWN_BUS" TOKULY_SEARCH_INDEX_PREFIX="${OWN_BUS}_"
    export TOKULY_S3_MEDIA_BUCKET="tokuly-media-$OWN_BUCKET" TOKULY_S3_PRIVATE_BUCKET="tokuly-private-$OWN_BUCKET"
    export TOKULY_PUBLIC_URL="http://$DEV_HOST:$webport" TOKULY_API_LISTEN="127.0.0.1:$port"
    export TOKULY_ADMIN_USER=e2e-admin@e2e.tokuly.test TOKULY_RATE_LIMITS=false TOKULY_QUEST_CLOCK_BADGES=false TOKULY_CHAT_E2EE_ENABLED=true TOKULY_NEWS_ALLOW_LOOPBACK=true TOKULY_DEV_MINI_APP_ALLOW_LOOPBACK=true TOKULY_DEV_WEBHOOK_ALLOW_PRIVATE=true TOKULY_NEWS_FEEDS=https://feeds.tokuly-e2e.example.com/news.xml
    # It takes part in the fediverse with servers on this machine: the tests' and the gallery's stand-in.
    export TOKULY_FEDERATION_ENABLED=true TOKULY_FEDERATION_ALLOW_LOOPBACK=true
    export TOKULY_RT_WS_LISTEN="127.0.0.1:$((port + 1))" TOKULY_RT_WT_LISTEN="0.0.0.0:$((port + 2))"
    export TOKULY_RT_PUBLIC_WT_URL="https://127.0.0.1:$((port + 2))/rt" TOKULY_RT_PUBLIC_WS_URL="ws://$DEV_HOST:$((port + 1))/rt/ws"
    [ -z "${TOKULY_MEDIAMTX_API_URL:-}" ] || pair_mediamtx "$name" "$port"
    start_own "api-$name" "$TOKULY_BIN" all
    answers_as_checkout "$name" "$port"
    echo "rooms and calls: LiveKit's webhooks go to the shared API, so this one sees who connected or dropped out up to 20 seconds late" ;;
  api-here-stop)
    #   dev.sh api-here-stop <name>            stops it; what it made stays for the next start
    #   dev.sh api-here-stop <name> --drop     stops every server of the name and removes what they made
    case "${3:-}" in
      '') stop_here "api-${2:?name}"; stop_one "mediamtx-$2" ;;
      --drop) own_drop "${2:?name}" ;;
      *) echo "usage: dev.sh api-here-stop <name> [--drop]" >&2; exit 2 ;;
    esac ;;
  api-here-list) own_list ;;
  web-here)
    # A dev server for the checkout you are in (a git worktree):
    #   dev.sh web-here <name> <port> [<api port>]     default API: the shared one on 58081
    # logs: $TOKULY_DEV_HOME/logs/web-<name>.log
    name=${2:?name}; port=${3:?port}; api=${4:-58081}; client_matches; own_api_known "$api"; claim web "$name"
    stop_one "web-$name"
    extra_server_gate web "$name"
    vite_settings "$api" "$(git rev-parse --show-toplevel)"
    start_own "web-$name" pnpm exec vite dev --port "$port" --strictPort --host 127.0.0.1
    say_up "web-$name" "$port" ;;
  web-build-here)
    # A production build of the checkout you are in, served as CI's browser tests use it. Run the
    # browser tests against this: a development server sends a page's hundreds of modules one by
    # one on its first visit, which often takes longer than the tests wait.
    #   dev.sh web-build-here <name> <port> [<api port>]     builds, then serves; stop: web-here-stop
    # logs: $TOKULY_DEV_HOME/logs/web-<name>-build.log, web-<name>.log
    name=${2:?name}; port=${3:?port}; api=${4:-58081}; client_matches; own_api_known "$api"; claim web "$name"
    stop_one "web-$name"
    vite_settings "$api" "$(git rev-parse --show-toplevel)"
    build_gate "$LOGS/web-$name-build.log" pnpm build || { echo "build failed: $LOGS/web-$name-build.log"; exit 1; }
    PORT=$port HOST=127.0.0.1 start_own "web-$name" node .output/server/index.mjs
    say_up "web-$name" "$port" ;;
  web-here-stop) stop_here "web-${2:?name}" ;;
  *) echo "usage: dev.sh api [fresh] | web | metro | infra | stop | metro-here <name> <port> [--watch] | metro-here-stop <name> | api-here <name> <api port> <web port> [fresh] | api-here-stop <name> [--drop] | api-here-list | web-here <name> <port> [<api port>] | web-build-here <name> <port> [<api port>] | web-here-stop <name>"; exit 1 ;;
esac
