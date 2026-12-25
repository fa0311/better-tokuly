#!/usr/bin/env bash
# Sandbox helper: run the backend binary and the web dev server on sandbox ports.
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
# macOS: Homebrew's ffmpeg has no WebP encoder and its ffmpeg-full is not linked. The API takes the first
# one on its PATH, so it comes first here, whatever the shell that starts it has.
[ -x /opt/homebrew/opt/ffmpeg-full/bin/ffmpeg ] && PATH=/opt/homebrew/opt/ffmpeg-full/bin:$PATH
# The shared web's port: 53000 unless $TOKULY_DEV_HOME/ports.env sets P_WEB (tools/dev/infra.sh reads it too).
[ -f "$TOKULY_DEV_HOME/ports.env" ] && . "$TOKULY_DEV_HOME/ports.env"
: "${P_WEB:=53000}"
RUN=${TOKULY_DEV_HOME:-$HOME/tokuly-dev}/run; LOGS=${TOKULY_DEV_HOME:-$HOME/tokuly-dev}/logs
BIN=${TOKULY_BIN:-${TOKULY_DEV_HOME:-$HOME/tokuly-dev}/target/main/debug/tokuly}; [ -x "$BIN" ] || BIN=${TOKULY_DEV_HOME:-$HOME/tokuly-dev}/bin/tokuly-dev-api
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
  eval "$("$REPO/tools/dev/infra.sh" env | grep -E 'TOKULY_(S3_PUBLIC_ENDPOINT|LIVEKIT_PUBLIC_URL|LIVE_(WHIP|WHEP|HLS|PLAYBACK)_URL)=')"
  export TOKULY_S3_PUBLIC_ENDPOINT TOKULY_LIVEKIT_PUBLIC_URL TOKULY_LIVE_WHIP_URL TOKULY_LIVE_WHEP_URL TOKULY_LIVE_HLS_URL TOKULY_LIVE_PLAYBACK_URL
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
  export TOKULY_LIVE_PLAYBACK_URL="http://127.0.0.1:$(($1 + 7))" TOKULY_LIVE_RTMP_URL="rtmp://127.0.0.1:$(($1 + 8))"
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
    MTX_PLAYBACKADDRESS="127.0.0.1:$(($2 + 7))" MTX_RTMPADDRESS="127.0.0.1:$(($2 + 8))" \
    MTX_SRTADDRESS="127.0.0.1:$(($2 + 9))" MTX_PATHDEFAULTS_RECORDPATH="$recordings/%path/%s-%f" \
    "$DETACHED" "${TOKULY_DEV_HOME:-$HOME/tokuly-dev}/bin/mediamtx" "$REPO/infra/mediamtx/mediamtx.yml" \
    >"$LOGS/mediamtx-$1.log" 2>&1 & record_pid "mediamtx-$1"
}
# One production web build at a time on the machine: each takes about a gigabyte and every core for
# a minute, and overlapping ones slowed every agent's tests. Waits for the one running; who holds
# it is in run/web-build.holder.
build_gate() { # command...
  local status=0
  exec 8>"$RUN/web-build.lock"
  flock -n 8 || { echo "web build: waiting for $(cat "$RUN/web-build.holder" 2>/dev/null)" >&2; flock 8; }
  echo "pid=$$ since=$(date '+%F %T') worktree=$(pwd)" >"$RUN/web-build.holder"
  "$@" 8>&- || status=$?
  exec 8>&-
  return $status
}
# Extra development servers of a kind (`web-here`'s Vite, `metro-here`'s Metro) besides the
# shared one: each is 1.5 GB or more, and five agents each running their own filled the container's
# memory. So there is one extra Vite, and one extra Metro for each emulator the machine may run (it
# serves the app on one). The next one waits for one that runs to stop (`*-here-stop`); the shared
# server is never counted.
extra_server_gate() { # kind (web | metro), name: waits, then holds the lock while the caller starts it
  local kind=$1 name=$2 f pid others limit=1 said=
  [ "$kind" = metro ] && limit=$(emulator_count)
  exec 7>"$RUN/$kind-here.lock"
  flock 7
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
    [ -n "$said" ] || echo "$kind-here: $limit extra $kind allowed here, and running: ${others[*]}; waiting for one to stop ($kind-here-stop <name>)" >&2
    said=1; sleep 10
  done
}
# Metro under the name $1 for the checkout $2 on port $3, talking to the shared web server on :$P_WEB
# (Metro puts the address into the bundle). It serves the checkout as it was at the start: a Metro
# that follows the files (`--watch` as $4) reloads the running app at every edit, pull or generated
# file, and a Maestro flow then finds itself back on the first screen. `CI` is Expo's own switch for it.
start_metro() {
  local name=$1 checkout=$2 port=$3
  if [ "${4:-}" = --watch ]; then unset CI; else export CI=1; fi
  cd "$checkout/apps/mobile"; pnpm run --silent generated >/dev/null
  EXPO_PUBLIC_TOKULY_URL=${TOKULY_DEV_APP_SERVER:-http://localhost:$P_WEB} EXPO_PUBLIC_TOUCH_LOG=1 EXPO_PUBLIC_HIDE_LOGBOX=1 \
    "$DETACHED" pnpm exec expo start --dev-client --port "$port" --host localhost 7>&- >"$LOGS/$name.log" 2>&1 & record_pid "$name"
  # Expo rewrites the tracked tsconfig.json when it starts; the checkout stays clean.
  for _ in $(seq 60); do grep -q 'Logs for your project' "$LOGS/$name.log" 2>/dev/null && break; sleep 1; done
  git -C "$checkout" checkout -q -- apps/mobile/tsconfig.json || true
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
# The start time of a process, to tell it from a later one that got its PID.
started_at() { LC_ALL=C ps -o lstart= -p "$1" 2>/dev/null | tr -s ' '; }
# Remember what was just started in the background under <name> (its PID is $!): the pid file, and
# the start time `stop_one` checks the PID against.
record_pid() { echo $! >"$RUN/$1.pid"; started_at $! >"$RUN/$1.start"; if [ -w "/proc/$!/oom_score_adj" ]; then echo "${TOKULY_DEV_OOM_ADJ:--500}" >"/proc/$!/oom_score_adj" 2>/dev/null || true; fi; }
# Stops what this script started under <name>, only if the PID in the file still is that process
# (a PID is reused: a stale file must not take down a stranger). Every kill is logged with who asked.
# `detached` made it the leader of a process group, and the whole group is stopped: a server started
# through `pnpm exec` is a child or grandchild, and not every pnpm passes the signal on. Returns when
# the group is gone, so that the next server finds the port free.
stop_one() {
  local pid started group
  [ -f "$RUN/$1.pid" ] || return 0
  pid=$(cat "$RUN/$1.pid"); started=$(cat "$RUN/$1.start" 2>/dev/null || true)
  if kill -0 "$pid" 2>/dev/null; then
    if [ -n "$started" ] && [ "$(started_at "$pid")" != "$started" ]; then
      echo "$(date '+%F %T') dev.sh stop $1: pid $pid is $(ps -o args= -p "$pid" | cut -c1-100), not what was started: left alone" >>"$LOGS/kills.log"
    else
      echo "$(date '+%F %T') dev.sh stop $1: pid $pid ($(ps -o args= -p "$pid" | cut -c1-100)), asked by pid $PPID ($(ps -o args= -p "$PPID" 2>/dev/null | cut -c1-100))" >>"$LOGS/kills.log"
      group=$pid
      [ "$(ps -o pgid= -p "$pid" | tr -d ' ')" = "$pid" ] && group=-$pid
      kill -- "$group" 2>/dev/null || true
      for _ in $(seq 75); do kill -0 -- "$group" 2>/dev/null || break; sleep 0.2; done
      if kill -0 -- "$group" 2>/dev/null; then
        echo "$(date '+%F %T') dev.sh stop $1: pid $pid did not end in 15 seconds: killed" >>"$LOGS/kills.log"
        kill -KILL -- "$group" 2>/dev/null || true
      fi
    fi
  fi
  rm -f "$RUN/$1.pid" "$RUN/$1.start"
}
# The name of a pair or an extra server belongs to the checkout that started it: its PID file, log,
# settings and database carry the name, so a second checkout that picked the same one would stop the
# first one's server and take its database. Refused while a server of that name runs for another checkout.
claim() { # <name>
  local mine owner running
  own_name_free "$1" || exit 2
  mine=$(git rev-parse --show-toplevel)
  exec 6>"$RUN/names.lock"; flock 6
  owner=$(cat "$RUN/$1.checkout" 2>/dev/null || true); running=$(own_running "$1")
  if [ -n "$running" ] && [ -n "$owner" ] && [ "$owner" != "$mine" ]; then
    echo "dev.sh: the name $1 is in use by $owner (${running//$'\n'/ }); take your checkout's: $("$REPO/tools/agent/scratch.sh" name)" >&2
    exit 1
  fi
  echo "$mine" >"$RUN/$1.checkout"
  exec 6>&-
}
case "${1:-}" in
  api)
    stop_one api
    eval "$("$REPO/tools/dev/infra.sh" env)"
    # `dev.sh api fresh` recreates the database (needed when a migration that already ran was edited);
    # plain `dev.sh api` keeps it and only applies new migrations, so running browser tests survive a restart.
    ADMIN_URL="$TOKULY_DATABASE_URL"
    if [ "${2:-}" = fresh ]; then
      psql "$ADMIN_URL" -qc 'DROP DATABASE IF EXISTS tokuly_dev WITH (FORCE)' >/dev/null
    fi
    psql "$ADMIN_URL" -qAtc "SELECT 1 FROM pg_database WHERE datname='tokuly_dev'" | grep -q 1 \
      || psql "$ADMIN_URL" -qc 'CREATE DATABASE tokuly_dev' >/dev/null
    export TOKULY_DATABASE_URL="${ADMIN_URL%/*}/tokuly_dev"
    first_config dev
    export TOKULY_PUBLIC_URL=http://localhost:$P_WEB TOKULY_API_LISTEN=127.0.0.1:58081
    # The account with this handle becomes admin when it signs up (used by the browser tests).
    # Browser tests sign up many accounts from one address.
    export TOKULY_ADMIN_USER=e2e-admin@e2e.tokuly.test TOKULY_RATE_LIMITS=false TOKULY_QUEST_CLOCK_BADGES=false TOKULY_NEWS_ALLOW_LOOPBACK=true TOKULY_DEV_MINI_APP_ALLOW_LOOPBACK=true
    export TOKULY_RT_WS_LISTEN=127.0.0.1:58082 TOKULY_RT_WT_LISTEN=0.0.0.0:54433
    export TOKULY_RT_PUBLIC_WT_URL=https://127.0.0.1:54433/rt TOKULY_RT_PUBLIC_WS_URL=ws://localhost:58082/rt/ws
    # Web engineers in their own checkouts run dev servers on 53010-53039 against this API.
    export TOKULY_RT_ALLOWED_ORIGINS="$(for p in $(seq 53010 53039); do printf 'http://localhost:%s,' "$p"; done | sed 's/,$//')"
    "$DETACHED" "$BIN" all >"$LOGS/tokuly.log" 2>&1 & record_pid api
    # Until the first stable release migrations are edited in place (docs/develop/backend/database.md), and the kept
    # database then refuses the new binary:
    # recreate it once, as `dev.sh api fresh` would.
    if [ "${2:-}" != fresh ]; then
      for _ in $(seq 1 60); do
        curl -fs -o /dev/null http://127.0.0.1:58081/healthz && break
        if grep -q 'was previously applied but has been modified' "$LOGS/tokuly.log"; then
          echo "dev API: a migration it had applied was edited; recreating the dev database" >&2
          exec "$(readlink -f "$0")" api fresh
        fi
        kill -0 "$(cat "$RUN/api.pid")" 2>/dev/null || break
        sleep 1
      done
    fi ;;
  web)
    stop_one web
    cd "$REPO/apps/web"; browser_addresses 58081
    TOKULY_DEV_API_URL=http://127.0.0.1:58081 TOKULY_DEV_TILES_URL=http://127.0.0.1:58090 \
      TOKULY_DEV_MEDIA_URL=$(media_url 58081) \
      "$DETACHED" pnpm exec vite dev --port "$P_WEB" --strictPort --host 127.0.0.1 >"$LOGS/web.log" 2>&1 & record_pid web
    for _ in $(seq 60); do
      grep -q 'ready in' "$LOGS/web.log" 2>/dev/null && break
      kill -0 "$(cat "$RUN/web.pid")" 2>/dev/null || { echo "the shared web did not start: $LOGS/web.log" >&2; exit 1; }
      sleep 1
    done ;;
  metro)
    # Metro for the debug build of the app (an Android dev client, android/builds/tokuly-debug-*.apk) on :58085:
    # the app loads its JavaScript from here, over `adb reverse tcp:58085`. It serves the checkout this
    # script is in as it is now (`start_metro`): tools/agent/pull-main.sh starts it again after a pull.
    stop_one metro
    start_metro metro "$REPO" 58085 ;;
  metro-here)
    # Metro for this worktree's JavaScript besides the shared one: one extra per emulator (the next waits).
    #   dev.sh metro-here <name> <port> [--watch]      stop: metro-here-stop <name>
    # Run it again to serve what changed since; `--watch` follows every edit instead, for writing a
    # screen with the app open, and is not for Maestro flows. TOKULY_DEV_APP_SERVER=<origin>: the
    # address the app starts at instead of the shared web server's.
    name=${2:?name}; port=${3:?port}; watch=${4:-}; claim "$name"
    case "$watch" in "" | --watch) ;; *) echo "dev.sh metro-here <name> <port> [--watch]" >&2; exit 2 ;; esac
    stop_one "metro-$name"
    extra_server_gate metro "$name"
    start_metro "metro-$name" "$(git rev-parse --show-toplevel)" "$port" "$watch" ;;
  metro-here-stop) stop_one "metro-${2:?name}" ;;
  api-here)
    # A complete, separate backend for the checkout you are in: its own database, cache, event
    # streams, analytics database, search indexes and buckets (own-server.sh), so it can run next to the
    # shared API. `api-here-stop <name> --drop` removes all of it.
    #   TOKULY_BIN=<your build>/debug/tokuly dev.sh api-here <name> <api port> <web port>
    # Listens on <api port> (API), <api port>+1 (realtime WebSocket), <api port>+2 (WebTransport);
    # while the shared MediaMTX runs, the pair gets its own on <api port>+3 to +9 (`pair_mediamtx`).
    # The database is recreated on every start. logs: $TOKULY_DEV_HOME/logs/api-<name>.log
    name=${2:?name}; port=${3:?api port}; webport=${4:?web port}; claim "$name"
    [ -n "${TOKULY_BIN:-}" ] || { echo "set TOKULY_BIN to the tokuly binary of your build"; exit 1; }
    not_older_than_checkout "$TOKULY_BIN"
    stop_one "api-$name"
    eval "$("$REPO/tools/dev/infra.sh" env)"
    ADMIN_URL="$TOKULY_DATABASE_URL"; own_places "$name"; db=$OWN_DB; own_record "$name" "$port"
    psql "$ADMIN_URL" -qc "DROP DATABASE IF EXISTS $db WITH (FORCE)" -c "CREATE DATABASE $db" >/dev/null
    curl -fsS "$TOKULY_CLICKHOUSE_URL/" --user "$TOKULY_CLICKHOUSE_USER:$TOKULY_CLICKHOUSE_PASSWORD" \
      --data-binary "CREATE DATABASE IF NOT EXISTS $db" >/dev/null
    export TOKULY_DATABASE_URL="${ADMIN_URL%/*}/$db" TOKULY_CLICKHOUSE_DATABASE="$db"
    first_config "$name"
    export TOKULY_VALKEY_URL="${TOKULY_VALKEY_URL%/}/$OWN_VALKEY"
    export TOKULY_NATS_PREFIX="$OWN_BUS" TOKULY_SEARCH_INDEX_PREFIX="${OWN_BUS}_"
    export TOKULY_S3_MEDIA_BUCKET="tokuly-media-$OWN_BUCKET" TOKULY_S3_PRIVATE_BUCKET="tokuly-private-$OWN_BUCKET"
    export TOKULY_PUBLIC_URL="http://$DEV_HOST:$webport" TOKULY_API_LISTEN="127.0.0.1:$port"
    export TOKULY_ADMIN_USER=e2e-admin@e2e.tokuly.test TOKULY_RATE_LIMITS=false TOKULY_QUEST_CLOCK_BADGES=false TOKULY_NEWS_ALLOW_LOOPBACK=true TOKULY_DEV_MINI_APP_ALLOW_LOOPBACK=true
    export TOKULY_RT_WS_LISTEN="127.0.0.1:$((port + 1))" TOKULY_RT_WT_LISTEN="0.0.0.0:$((port + 2))"
    export TOKULY_RT_PUBLIC_WT_URL="https://127.0.0.1:$((port + 2))/rt" TOKULY_RT_PUBLIC_WS_URL="ws://$DEV_HOST:$((port + 1))/rt/ws"
    [ -z "${TOKULY_MEDIAMTX_API_URL:-}" ] || pair_mediamtx "$name" "$port"
    "$DETACHED" "$TOKULY_BIN" all >"$LOGS/api-$name.log" 2>&1 & record_pid "api-$name" ;;
  api-here-stop)
    #   dev.sh api-here-stop <name>            stops it; what it made stays for the next start
    #   dev.sh api-here-stop <name> --drop     stops every server of the name and removes what they made
    case "${3:-}" in
      '') stop_one "api-${2:?name}"; stop_one "mediamtx-$2" ;;
      --drop) own_drop "${2:?name}" ;;
      *) echo "usage: dev.sh api-here-stop <name> [--drop]" >&2; exit 2 ;;
    esac ;;
  api-here-list) own_list ;;
  web-here)
    # A dev server for the checkout you are in (a git worktree):
    #   dev.sh web-here <name> <port> [<api port>]     default API: the shared one on 58081
    # logs: $TOKULY_DEV_HOME/logs/web-<name>.log
    name=${2:?name}; port=${3:?port}; api=${4:-58081}; client_matches; claim "$name"
    stop_one "web-$name"
    extra_server_gate web "$name"
    cd "$(git rev-parse --show-toplevel)/apps/web"; browser_addresses "$api"
    TOKULY_DEV_API_URL=http://127.0.0.1:$api TOKULY_DEV_TILES_URL=http://127.0.0.1:58090 \
      TOKULY_DEV_MEDIA_URL=$(media_url "$api") \
      "$DETACHED" pnpm exec vite dev --port "$port" --strictPort --host 127.0.0.1 7>&- >"$LOGS/web-$name.log" 2>&1 & record_pid "web-$name" ;;
  web-build-here)
    # A production build of the checkout you are in, served as CI's browser tests use it. Run the
    # browser tests against this: a development server sends a page's hundreds of modules one by
    # one on its first visit, which often takes longer than the tests wait.
    #   dev.sh web-build-here <name> <port> [<api port>]     builds, then serves; stop: web-here-stop
    # logs: $TOKULY_DEV_HOME/logs/web-<name>-build.log, web-<name>.log
    name=${2:?name}; port=${3:?port}; api=${4:-58081}; client_matches; claim "$name"
    stop_one "web-$name"
    cd "$(git rev-parse --show-toplevel)/apps/web"; browser_addresses "$api"
    TOKULY_DEV_MEDIA_URL=$(media_url "$api")
    export TOKULY_DEV_MEDIA_URL TOKULY_DEV_API_URL=http://127.0.0.1:$api TOKULY_DEV_TILES_URL=http://127.0.0.1:58090
    build_gate pnpm build >"$LOGS/web-$name-build.log" 2>&1 || { echo "build failed: $LOGS/web-$name-build.log"; exit 1; }
    PORT=$port HOST=127.0.0.1 "$DETACHED" node .output/server/index.mjs >"$LOGS/web-$name.log" 2>&1 &
    record_pid "web-$name" ;;
  web-here-stop) stop_one "web-${2:?name}" ;;
  api-stop) stop_one api ;;
  stop) stop_one api; stop_one web ;;
  *) echo "usage: dev.sh api [fresh] | web | metro | metro-here <name> <port> [--watch] | metro-here-stop <name> | api-stop | api-here <name> <api port> <web port> | api-here-stop <name> [--drop] | api-here-list | web-here <name> <port> [<api port>] | web-build-here <name> <port> [<api port>] | web-here-stop <name> | stop"; exit 1 ;;
esac
