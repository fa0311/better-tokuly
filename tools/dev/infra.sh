#!/usr/bin/env bash
# Runs Tokuly's backing services natively (no Docker) for backend development
# and for machines where a container runtime is unavailable.
#
#   tools/dev/infra.sh install   download the service binaries, and newer ones for those of an older version
#   tools/dev/infra.sh up        start everything in the background
#   tools/dev/infra.sh down      stop everything
#   tools/dev/infra.sh restart <service>   stop one service and start what is down again
#   tools/dev/infra.sh status    show what is running
#   tools/dev/infra.sh answers   exit 0 when everything `up` starts with the same settings accepts connections, else name what does not
#   tools/dev/infra.sh env       print `export TOKULY_...` lines for this setup
#   tools/dev/infra.sh versions  print each service's version: the stack's and the one installed here
#
# Linux (x86-64) and macOS (Apple silicon). Everything is downloaded into
# $TOKULY_DEV_HOME/bin, at the versions of compose.yaml, except what has no build of its
# own: PostgreSQL (with PostGIS) and Valkey come from the OS package manager
# on Linux and from Homebrew on macOS (`install` runs `brew install`).
# Ports can be overridden by exporting the P_* variables below or by putting
# them in $TOKULY_DEV_HOME/ports.env.
#
# The media server for live streams (MediaMTX) is started on request only:
#   TOKULY_DEV_MEDIAMTX=1 tools/dev/infra.sh up
# because the live domain's own test starts one on the same ports. While it
# runs, `env` also prints the TOKULY_LIVE_* settings that point the API at it.
# LiveKit (audio rooms and calls) starts unless TOKULY_DEV_LIVEKIT=0.
#
# The basemap's tiles (go-pmtiles) start on request only, on port $P_TILES:
#   TOKULY_DEV_TILES=1 tools/dev/infra.sh up
# The first start makes two small archives in $DATA/tiles from the newest Protomaps planet build
# (about 400 MB, a minute): `world` to zoom 6 and `region` to zoom 15 for TOKULY_DEV_TILES_REGION
# (min_lon,min_lat,max_lon,max_lat; default greater Tokyo); production's are made by
# infra/tiles/entrypoint.sh. The TileJSON names its tiles under http://localhost:$P_WEB/tiles, where the
# web app's server forwards /tiles to this port. It listens on this machine only: a phone or an
# emulator gets the tiles from the web app too. The map's fonts and icons come from protomaps.github.io.
#
# The edge (Caddy with infra/caddy/Caddyfile, the one address the apps talk to:
# /api, /rt/ws, /media, ...) also starts on request only, on port $P_EDGE:
#   TOKULY_DEV_EDGE=1 tools/dev/infra.sh up
# It forwards to the API and the realtime gateway that `tokuly all` runs here,
# to the web app on $P_WEB and the tiles on $P_TILES when they run.
#
# On Linux, `install` also puts ONNX Runtime in $TOKULY_DEV_HOME/onnxruntime (with
# `uv`), for the screening of uploads and the cut-out ("背景を消す"): with CUDA where
# an NVIDIA card answers (2.3 GB), the CPU build elsewhere (35 MB; it screens, the cut-out needs
# the card). The backend fetches the models' weights itself, into $TOKULY_DEV_HOME/models.
set -euo pipefail

REPO="$(cd "$(dirname "$(readlink -f "${BASH_SOURCE[0]}")")/../.." && pwd)"
# shellcheck source=tools/lib/sha256.sh
. "$REPO/tools/lib/sha256.sh"
DEV_HOME="${TOKULY_DEV_HOME:-$HOME/tokuly-dev}"
BIN="$DEV_HOME/bin"
DATA="$DEV_HOME/data"
LOGS="$DEV_HOME/logs"
RUN="$DEV_HOME/run"
mkdir -p "$BIN" "$DATA" "$LOGS" "$RUN"
# shellcheck disable=SC1091
[ -f "$DEV_HOME/ports.env" ] && . "$DEV_HOME/ports.env"

: "${P_POSTGRES:=5432}" "${P_VALKEY:=6379}" "${P_NATS:=4222}" "${P_NATS_HTTP:=8222}"
: "${P_S3:=9000}" "${P_S3_CONSOLE:=9001}" "${P_CLICKHOUSE_HTTP:=8123}" "${P_CLICKHOUSE_TCP:=9440}"
: "${P_MEILI:=7700}" "${P_SMTP:=1025}" "${P_MAILPIT:=8025}"
: "${P_MEDIAMTX_RTMP:=1935}" "${P_MEDIAMTX_HLS:=8888}" "${P_MEDIAMTX_WEBRTC:=8889}" "${P_MEDIAMTX_API:=9997}"
: "${P_MEDIAMTX_SRT:=8890}" "${P_MEDIAMTX_ICE:=8189}" "${P_MEDIAMTX_RTSP:=8554}"
: "${P_LIVEKIT:=7880}" "${P_LIVEKIT_TCP:=7881}" "${P_LIVEKIT_UDP:=7882}"
# Where the API listens (TOKULY_API_LISTEN): LiveKit posts its webhook there, MediaMTX asks who may publish.
: "${P_API:=8081}"
# The edge and what it forwards to besides the API.
: "${P_EDGE:=8080}" "${P_RT_WS:=8082}" "${P_WEB:=3000}" "${P_TILES:=8090}"

# The release builds this machine runs.
case "$(uname -s)-$(uname -m)" in
  Linux-x86_64) PLATFORM=linux-amd64 ;;
  Darwin-arm64) PLATFORM=darwin-arm64 ;;
  *) PLATFORM=unsupported ;;
esac
# PostgreSQL 18, as in the Compose stack (the PostGIS of Homebrew is built for it).
if [ "$PLATFORM" = darwin-arm64 ]; then
  BREW_PREFIX="$(brew --prefix 2>/dev/null || echo /opt/homebrew)"
  : "${PG_BIN:=$BREW_PREFIX/opt/postgresql@18/bin}"
  PG_LOCALE=en_US.UTF-8
else
  : "${PG_BIN:=$(ls -d /usr/lib/postgresql/*/bin 2>/dev/null | sort -V | tail -1)}"
  PG_LOCALE=C.UTF-8
fi
# Three quarters are for test runs, which share them out (backend/crates/testkit/src/machine.rs), the rest
# for servers, each of which takes up to 22.
PG_MAX_CONNECTIONS=500
# As in compose.dev.yaml, and written into a file of ours that the server reads (`postgres_conf`). Without waiting for the disk: what is in here can be made
# again, and every CREATE and DROP DATABASE of a test run waits for a checkpoint of the whole server, which took up to
# minutes while many runs wrote. If the machine itself goes down (not only PostgreSQL), the data directory may be
# damaged, and is then removed and made again.
PG_SETTINGS="max_connections=$PG_MAX_CONNECTIONS fsync=off synchronous_commit=off full_page_writes=off"

# The versions are written down once, where the stack takes them from: the images of compose.yaml and the
# Dockerfiles. Dependabot moves them there.
image_version() { # image
  sed -n "s|^ *image: $1:v\\{0,1\\}\\([0-9][0-9.]*\\).*|\\1|p" "$REPO/compose.yaml" | sed -n 1p | grep . \
    || { echo "infra.sh: compose.yaml names no version of $1" >&2; return 1; }
}
arg_version() { # Dockerfile, argument
  sed -n "s|^ARG $2=\\([0-9.]*\\)$|\\1|p" "$REPO/$1" | grep . || { echo "infra.sh: $1 has no $2" >&2; return 1; }
}
NATS_VERSION="$(image_version nats)"
MEILI_VERSION="$(image_version getmeili/meilisearch)"
RUSTFS_VERSION="$(image_version rustfs/rustfs)"
CLICKHOUSE_VERSION="$(image_version clickhouse/clickhouse-server)"
MAILPIT_VERSION="$(image_version axllent/mailpit)"
MEDIAMTX_VERSION="$(image_version bluenviron/mediamtx)"
LIVEKIT_VERSION="$(image_version livekit/livekit-server)"
CADDY_VERSION="$(image_version caddy)"
PMTILES_VERSION="$(arg_version infra/tiles/Dockerfile PMTILES_VERSION)"
ONNXRUNTIME_VERSION="$(arg_version infra/docker/backend.Dockerfile ONNXRUNTIME_VERSION)"

S3_ACCESS_KEY="${TOKULY_S3_ACCESS_KEY:-tokuly}"
S3_SECRET_KEY="${TOKULY_S3_SECRET_KEY:-tokuly-secret}"
MEILI_KEY="${TOKULY_MEILI_KEY:-tokuly-meili-key}"
# The backend's defaults.
CLICKHOUSE_USER=tokuly
CLICKHOUSE_PASSWORD=tokuly
LIVEKIT_KEY="${TOKULY_LIVEKIT_API_KEY:-tokulydev}"
LIVEKIT_SECRET="${TOKULY_LIVEKIT_API_SECRET:-tokuly-livekit-dev-secret-0123456789}"
# Two different secrets: what MediaMTX presents to the API's hook, and what
# the worker presents to MediaMTX's control API.
LIVE_HOOK_SECRET="${TOKULY_LIVE_HOOK_SECRET:-tokuly-live-hook-dev-secret-0123456789}"
MEDIAMTX_API_SECRET="${TOKULY_MEDIAMTX_API_SECRET:-tokuly-mediamtx-api-dev-secret-0123456789}"
RECORDINGS="$DATA/mediamtx/recordings"

fetch() { # url dest
  echo "  downloading $(basename "$2")"
  case "$1" in
    # Homebrew's registry gives a public package to anyone who sends a token, whatever it says.
    https://ghcr.io/*) curl -fsSL --retry 3 -H "Authorization: Bearer QQ==" -o "$2" "$1" ;;
    *) curl -fsSL --retry 3 -o "$2" "$1" ;;
  esac
}

# The checksums of LiveKit's builds, by version: a new one in compose.yaml needs its two here (`versions` says so).
release_sha256() { # service
  case "$1:$PLATFORM:$LIVEKIT_VERSION" in
    livekit-server:linux-amd64:1.14.1) echo 29343c0fec9fd0ef87e68fd339eb7aae4b8c9c22217db7b5695bb0290f91eb54 ;;
    livekit-server:darwin-arm64:1.14.1) echo 52b4edad3b8c1aef3a4b7be343de5e86b91ff6ae57e2d18fd7a7bab852f8fab3 ;;
    livekit-server:*) echo "infra.sh: no checksum of LiveKit $LIVEKIT_VERSION for $PLATFORM: write it into release_sha256" >&2; return 1 ;;
  esac
}

# Where each service's build for this machine is released.
release_url() { # service
  case "$1:$PLATFORM" in
    nats-server:linux-amd64) echo "https://github.com/nats-io/nats-server/releases/download/v$NATS_VERSION/nats-server-v$NATS_VERSION-linux-amd64.tar.gz" ;;
    nats-server:darwin-arm64) echo "https://github.com/nats-io/nats-server/releases/download/v$NATS_VERSION/nats-server-v$NATS_VERSION-darwin-arm64.tar.gz" ;;
    meilisearch:linux-amd64) echo "https://github.com/meilisearch/meilisearch/releases/download/v$MEILI_VERSION/meilisearch-linux-amd64" ;;
    meilisearch:darwin-arm64) echo "https://github.com/meilisearch/meilisearch/releases/download/v$MEILI_VERSION/meilisearch-macos-apple-silicon" ;;
    rustfs:linux-amd64) echo "https://github.com/rustfs/rustfs/releases/download/$RUSTFS_VERSION/rustfs-linux-x86_64-gnu-v$RUSTFS_VERSION.zip" ;;
    rustfs:darwin-arm64) echo "https://github.com/rustfs/rustfs/releases/download/$RUSTFS_VERSION/rustfs-macos-aarch64-v$RUSTFS_VERSION.zip" ;;
    clickhouse:linux-amd64) echo "https://github.com/ClickHouse/ClickHouse/releases/download/v$CLICKHOUSE_VERSION-stable/clickhouse-common-static-$CLICKHOUSE_VERSION-amd64.tgz" ;;
    clickhouse:darwin-arm64) echo "https://github.com/ClickHouse/ClickHouse/releases/download/v$CLICKHOUSE_VERSION-stable/clickhouse-macos-aarch64" ;;
    mailpit:linux-amd64) echo "https://github.com/axllent/mailpit/releases/download/v$MAILPIT_VERSION/mailpit-linux-amd64.tar.gz" ;;
    mailpit:darwin-arm64) echo "https://github.com/axllent/mailpit/releases/download/v$MAILPIT_VERSION/mailpit-darwin-arm64.tar.gz" ;;
    mediamtx:linux-amd64) echo "https://github.com/bluenviron/mediamtx/releases/download/v$MEDIAMTX_VERSION/mediamtx_v${MEDIAMTX_VERSION}_linux_amd64.tar.gz" ;;
    mediamtx:darwin-arm64) echo "https://github.com/bluenviron/mediamtx/releases/download/v$MEDIAMTX_VERSION/mediamtx_v${MEDIAMTX_VERSION}_darwin_arm64.tar.gz" ;;
    livekit-server:linux-amd64) echo "https://github.com/livekit/livekit/releases/download/v$LIVEKIT_VERSION/livekit_${LIVEKIT_VERSION}_linux_amd64.tar.gz" ;;
    # LiveKit releases nothing for macOS. This is Homebrew's own build of the version above, by its checksum
    # (the one for macOS 15, which later versions run too), and not what `brew install` gives: that is the newest.
    livekit-server:darwin-arm64) echo "https://ghcr.io/v2/homebrew/core/livekit/blobs/sha256:$(release_sha256 livekit-server)" ;;
    pmtiles:linux-amd64) echo "https://github.com/protomaps/go-pmtiles/releases/download/v$PMTILES_VERSION/go-pmtiles_${PMTILES_VERSION}_Linux_x86_64.tar.gz" ;;
    pmtiles:darwin-arm64) echo "https://github.com/protomaps/go-pmtiles/releases/download/v$PMTILES_VERSION/go-pmtiles-${PMTILES_VERSION}_Darwin_arm64.zip" ;;
    caddy:linux-amd64) echo "https://github.com/caddyserver/caddy/releases/download/v$CADDY_VERSION/caddy_${CADDY_VERSION}_linux_amd64.tar.gz" ;;
    caddy:darwin-arm64) echo "https://github.com/caddyserver/caddy/releases/download/v$CADDY_VERSION/caddy_${CADDY_VERSION}_mac_arm64.tar.gz" ;;
    *) echo "infra.sh: no release of $1 for $PLATFORM" >&2; return 1 ;;
  esac
}

stack_version() { # binary
  case "$1" in
    nats-server) echo "$NATS_VERSION" ;;
    meilisearch) echo "$MEILI_VERSION" ;;
    rustfs) echo "$RUSTFS_VERSION" ;;
    clickhouse) echo "$CLICKHOUSE_VERSION" ;;
    mailpit) echo "$MAILPIT_VERSION" ;;
    mediamtx) echo "$MEDIAMTX_VERSION" ;;
    livekit-server) echo "$LIVEKIT_VERSION" ;;
    pmtiles) echo "$PMTILES_VERSION" ;;
    caddy) echo "$CADDY_VERSION" ;;
  esac
}

# What a binary in $BIN says it is; nothing when it is not there.
installed_version() { # binary
  local ask=--version
  case "$1" in mailpit) ask="version --no-release-check" ;; pmtiles | caddy) ask=version ;; esac
  # From its own directory: some print the path they were called by. All of the output is read.
  # shellcheck disable=SC2086 # one word per argument
  if [ -x "$BIN/$1" ]; then (cd "$BIN" && "./$1" $ask 2>&1 | grep -oE '[0-9]+(\.[0-9]+)+' | sed -n 1p) || true; fi
}

older() { [ "$1" != "$2" ] && [ "$(printf '%s\n%s\n' "$1" "$2" | sort -V | sed -n 1p)" = "$1" ]; }

# The name `start` and `restart` have for what a binary runs.
service_of() { # binary
  case "$1" in
    nats-server) echo nats ;; meilisearch) echo meili ;; livekit-server) echo livekit ;; pmtiles) echo tiles ;;
    caddy) echo edge ;; *) echo "$1" ;;
  esac
}

# Downloads a service into $BIN: an archive (the binary is the file at <path> inside it) or the binary itself.
# One that is there stays, but `install` ($UPDATE) replaces an older one. `up` only says so: it also runs by itself,
# to bring back what went down, and a service moves to a new version, its data with it, when somebody asks for that.
# Nothing is replaced by an older one: checkouts share $BIN, and no service here reads the data of a later version.
install_bin() { # name [path inside the archive, default: the name]
  local name="$1" member="${2:-$1}" url dir file sum has
  # A link, as this script made to Homebrew's LiveKit, is to something that changes by itself.
  if [ -L "$BIN/$name" ]; then rm -f "$BIN/$name"; fi
  has="$(installed_version "$name")"
  if [ -x "$BIN/$name" ]; then
    older "${has:-0}" "$(stack_version "$name")" || return 0
    if [ "$UPDATE" = 0 ]; then
      echo "  $name is ${has:-of an unknown version}, the stack has $(stack_version "$name"): \`tools/dev/infra.sh install\`"
      return 0
    fi
  fi
  url="$(release_url "$name")"
  dir="$tmp/$name"; mkdir -p "$dir"
  file="$dir/$(basename "$url")"
  fetch "$url" "$file"
  sum="$(release_sha256 "$name")" || return 1
  if [ -n "$sum" ] && [ "$(sha256 "$file")" != "$sum" ]; then
    echo "infra.sh: $url is not the build whose checksum is written down here" >&2; return 1
  fi
  case "$file" in
    *.tar.gz | *.tgz | */sha256:*) tar -xzf "$file" -C "$dir" ;;
    *.zip) unzip -q -o "$file" -d "$dir" ;;
    *) mv "$file" "$dir/$member" ;;
  esac
  # Beside it and then in its place: what runs keeps the file it was started from.
  install -m 0755 "$(find "$dir" -type f -path "*/$member" | head -1)" "$BIN/$name.new"
  mv -f "$BIN/$name.new" "$BIN/$name"
  if running "$(service_of "$name")"; then
    echo "  $name still runs as $has: \`tools/dev/infra.sh restart $(service_of "$name")\` once nobody uses it"
  fi
}

# What has no build of its own for macOS, from Homebrew.
brew_install() {
  local wanted=(postgresql@18 postgis valkey) missing=() formula
  for formula in "${wanted[@]}"; do brew list --formula "$formula" >/dev/null 2>&1 || missing+=("$formula"); done
  if [ "${#missing[@]}" -gt 0 ]; then
    echo "  brew install ${missing[*]}"
    HOMEBREW_NO_AUTO_UPDATE=1 HOMEBREW_NO_INSTALL_CLEANUP=1 brew install --quiet "${missing[@]}"
  fi
}

UPDATE=0
install_bins() {
  if [ "$PLATFORM" = unsupported ]; then
    echo "infra.sh: runs on Linux x86-64 and macOS on Apple silicon, not $(uname -s) $(uname -m)" >&2; exit 1
  fi
  local tmp; tmp="$(mktemp -d)"; trap 'rm -rf "$tmp"; trap - RETURN' RETURN
  [ "$PLATFORM" = darwin-arm64 ] && brew_install
  install_bin nats-server
  install_bin meilisearch
  install_bin rustfs
  if [ "$PLATFORM" = darwin-arm64 ]; then install_bin clickhouse; else install_bin clickhouse usr/bin/clickhouse; fi
  install_bin mailpit
  install_bin mediamtx
  [ "${TOKULY_DEV_LIVEKIT:-1}" = "1" ] && install_bin livekit-server
  install_bin pmtiles
  [ "${TOKULY_DEV_EDGE:-0}" = "1" ] && install_bin caddy
  install_onnxruntime
  echo "binaries ready in $BIN"
}

# Whether an NVIDIA card answers. Asked of the driver, not of /dev/nvidia0, which WSL does not have: there the
# card is behind /dev/dxg, and nvidia-smi in a directory that not every shell has on its PATH.
nvidia_card() { PATH="$PATH:/usr/lib/wsl/lib" nvidia-smi -L 2>/dev/null | grep '^GPU ' >/dev/null; }

# ONNX Runtime, one flat directory as in the backend image: with its CUDA provider and the CUDA libraries
# where there is a card, the CPU build elsewhere. A machine that got a card since gets the other build.
ONNXRUNTIME="$DEV_HOME/onnxruntime"
install_onnxruntime() {
  [ "$PLATFORM" = linux-amd64 ] || return 0
  local package=onnxruntime what="for the CPU (no NVIDIA card answers)" files=()
  if nvidia_card; then package="onnxruntime-gpu[cuda,cudnn]" what="with CUDA"; fi
  [ -e "$ONNXRUNTIME/libonnxruntime.so.$ONNXRUNTIME_VERSION" ] \
    && { [ "$package" = onnxruntime ] || [ -e "$ONNXRUNTIME/libonnxruntime_providers_cuda.so" ]; } && return 0
  command -v uv >/dev/null || { echo "  WARNING: no uv, so no ONNX Runtime: uploads are not screened, the cut-out is off"; return 0; }
  echo "  ONNX Runtime $ONNXRUNTIME_VERSION $what"
  uv pip install -q --python 3.12 --target "$tmp/wheels" "$package==$ONNXRUNTIME_VERSION"
  files=("libonnxruntime.so.$ONNXRUNTIME_VERSION" libonnxruntime_providers_shared.so)
  [ "$package" = onnxruntime ] || files+=(libonnxruntime_providers_cuda.so "$tmp"/wheels/nvidia/*/lib/*.so*)
  rm -rf "${ONNXRUNTIME:?}"; mkdir -p "$ONNXRUNTIME"
  (cd "$tmp/wheels/onnxruntime/capi" && cp -L "${files[@]}" "$ONNXRUNTIME/")
  ln -s "libonnxruntime.so.$ONNXRUNTIME_VERSION" "$ONNXRUNTIME/libonnxruntime.so"
}

# The start time of a process, to tell it from a later one that got its PID.
started_at() { LC_ALL=C ps -o lstart= -p "$1" 2>/dev/null | tr -s ' '; }

# After a restart of the machine a PID file is still there, and its number is some other process.
running() {
  local pid started
  pid="$(cat "$RUN/$1.pid" 2>/dev/null)" && [ -n "$pid" ] && kill -0 "$pid" 2>/dev/null || return 1
  started="$(cat "$RUN/$1.start" 2>/dev/null || true)"
  [ -z "$started" ] || [ "$(started_at "$pid")" = "$started" ]
}

# Where a service goes down at the OOM killer: below the builds and tests that share the memory
# limit of the machine (a container's limit can be lower than what `free` shows), never above.
# Lowering needs no privilege.
protect() { # pid
  [ -w "/proc/$1/oom_score_adj" ] && echo "${TOKULY_DEV_OOM_ADJ:--500}" >"/proc/$1/oom_score_adj" 2>/dev/null || true
}

# Long-lived services run detached (tools/dev/detached), so that nothing that ends the command that
# started them (a timeout, the end of an agent's call or of the agent) takes them down.
DETACHED="$(cd "$(dirname "$(readlink -f "${BASH_SOURCE[0]}")")" && pwd)/detached"
start() { # name command...
  local name="$1"; shift
  if running "$name"; then echo "  $name already running"; return; fi
  "$DETACHED" "$@" >"$LOGS/$name.log" 2>&1 &
  echo $! >"$RUN/$name.pid"
  started_at $! >"$RUN/$name.start"
  protect $!
  echo "  started $name (pid $!)"
}

# Stops what `start` started: only if the PID in the file still is that process, never a stranger
# that took the PID since. Every kill is logged with who asked.
stop() {
  local name="$1" pid started
  if [ "$name" = postgres ]; then stop_postgres; return; fi
  [ -f "$RUN/$name.pid" ] || return 0
  pid="$(cat "$RUN/$name.pid")"; started="$(cat "$RUN/$name.start" 2>/dev/null || true)"
  if kill -0 "$pid" 2>/dev/null; then
    if [ -n "$started" ] && [ "$(started_at "$pid")" != "$started" ]; then
      echo "  $name: pid $pid is another process now, not stopped"
      echo "$(date '+%F %T') infra.sh stop $name: pid $pid is $(ps -o args= -p "$pid" | cut -c1-100), not ours: left alone" >>"$LOGS/kills.log"
    else
      echo "$(date '+%F %T') infra.sh stop $name: pid $pid ($(ps -o args= -p "$pid" | cut -c1-100)), asked by pid $PPID ($(ps -o args= -p "$PPID" 2>/dev/null | cut -c1-100))" >>"$LOGS/kills.log"
      kill "$pid" 2>/dev/null || true
      # Until it is gone it has its port and its data, which the next one needs.
      for _ in $(seq 1 300); do kill -0 "$pid" 2>/dev/null || break; sleep 0.1; done
      if kill -0 "$pid" 2>/dev/null; then echo "  $name (pid $pid) was told to stop and still runs"; return 1; fi
      echo "  stopped $name"
    fi
  fi
  rm -f "$RUN/$name.pid" "$RUN/$name.start" "$RUN/$name.api"
}

# Whether the port the media servers call the API at (P_API) has another program, one that answers over HTTP. Its
# 200 would let every stream key in, and swallow every word of a room. Nothing there is fine: the API may start later.
api_port_taken() {
  local answer
  answer="$(curl -s -m 5 -o /dev/null -D - "http://127.0.0.1:$P_API/healthz" || true)"
  [ -n "$answer" ] && ! grep -qi '^tokuly-api-version:' <<<"$answer"
}

# Before `start` of a server that calls the API: writes down at which port, or says that the one that runs has another
# than `up` would give it (the check of a machine reads the file too, tools/agent/machine/env-check.sh).
calls_api() { # name
  local at
  if ! running "$1"; then echo "$P_API" >"$RUN/$1.api"; return; fi
  at="$(cat "$RUN/$1.api" 2>/dev/null || echo unknown)"
  [ "$at" = "$P_API" ] || echo "  $1 calls the API at port $at, not $P_API: \`tools/dev/infra.sh restart $1\` once nobody uses it"
}

wait_port() { # name port
  local until=$((SECONDS + 20))
  while [ "$SECONDS" -lt "$until" ]; do
    if "$REPO/tools/dev/port-open" "$2"; then return 0; fi
    sleep 0.2
  done
  echo "  WARNING: $1 did not open port $2 (see $LOGS/$1.log)"; return 1
}

# The postmaster runs (its own file says which process it is), or answers: under a heavy load it
# can take longer than pg_isready's default three seconds to, and `up` must not start a second one.
postgres_alive() {
  local pid; pid="$(head -1 "$DATA/postgres/postmaster.pid" 2>/dev/null || true)"
  { [ -n "$pid" ] && kill -0 "$pid" 2>/dev/null && [ "$(ps -o comm= -p "$pid" 2>/dev/null)" = postgres ]; } \
    || "$PG_BIN/pg_isready" -q -t 10 -h 127.0.0.1 -p "$P_POSTGRES"
}

stop_postgres() {
  postgres_alive || return 0
  echo "$(date '+%F %T') infra.sh stop postgres, asked by pid $PPID ($(ps -o args= -p "$PPID" 2>/dev/null | cut -c1-100))" >>"$LOGS/kills.log"
  "$PG_BIN/pg_ctl" -D "$DATA/postgres" -m fast stop >/dev/null && echo "  stopped postgres"
}

start_postgres() {
  # On macOS the server does not start in a shell that names no locale.
  LC_ALL="$PG_LOCALE" "$DETACHED" "$PG_BIN/pg_ctl" -D "$DATA/postgres" -l "$LOGS/postgres.log" -w start >/dev/null
  echo "  started postgres"
}

ask_postgres() { "$PG_BIN/psql" -h 127.0.0.1 -p "$P_POSTGRES" -U tokuly -d postgres -tAc "$1"; }

# The settings, in a file that a data directory of any age includes last, where it wins. In a file, not on the
# command line: a running server reads it again, so a changed setting does not wait for a start, which never comes
# on a machine where somebody is always connected. Whole at once: several checkouts may run `up`.
postgres_conf() {
  local setting dir="$DATA/postgres" include="include_if_exists = 'tokuly.conf'"
  {
    echo "# tools/dev/infra.sh writes this at every \`up\`."
    for setting in $PG_SETTINGS; do echo "${setting%%=*} = ${setting#*=}"; done
  } >"$dir/tokuly.conf.$$"
  mv -f "$dir/tokuly.conf.$$" "$dir/tokuly.conf"
  grep -qxF "$include" "$dir/postgresql.conf" || printf '%s\n' "$include" >>"$dir/postgresql.conf"
}

# Which settings the running server has otherwise: `max_connections=300, not 500`.
postgres_differs() {
  local setting has other=""
  for setting in $PG_SETTINGS; do
    has="$(ask_postgres "show ${setting%%=*}" 2>/dev/null || true)"
    [ "${has:-${setting#*=}}" = "${setting#*=}" ] || other+="${other:+, }${setting%%=*}=$has, not ${setting#*=}"
  done
  echo "$other"
}

# Who has the connections: `tokuly_dev 22, tokuly_slot_4 22`; nothing when nobody has any.
postgres_holders() {
  ask_postgres "select string_agg(datname || ' ' || n, ', ' order by datname) from (
    select datname, count(*) n from pg_stat_activity
    where backend_type = 'client backend' and pid <> pg_backend_pid() group by 1) held"
}

up_postgres() {
  local dir="$DATA/postgres"
  if [ ! -f "$dir/PG_VERSION" ]; then
    "$PG_BIN/initdb" -D "$dir" -U tokuly --auth=trust --encoding=UTF8 --locale="$PG_LOCALE" >"$LOGS/initdb.log" 2>&1
    cat >>"$dir/postgresql.conf" <<EOF
port = $P_POSTGRES
listen_addresses = '127.0.0.1'
unix_socket_directories = '/tmp'
shared_buffers = 512MB
EOF
  fi
  postgres_conf
  if ! postgres_alive; then
    start_postgres
  else
    echo "  postgres already running"
    # One started by an older script or by hand has other settings. Most change under whoever is connected;
    # what only a start changes does so when nobody is.
    local other holders
    other="$(postgres_differs)"
    if [ -n "$other" ]; then
      ask_postgres "select pg_reload_conf()" >/dev/null
      sleep 1 # each session reads them by itself
      echo "  postgres had $other: read its settings again"
      other="$(postgres_differs)"
    fi
    if [ -n "$other" ]; then
      if holders="$(postgres_holders 2>/dev/null)" && [ -z "$holders" ]; then
        echo "  postgres runs with $other, and nobody uses it: starting it again"
        stop_postgres; start_postgres
      else
        echo "  postgres runs with $other, and is in use (${holders:-unknown}): \`tools/dev/infra.sh restart postgres\` once those are stopped"
      fi
    fi
  fi
  postgres_alive && protect "$(head -1 "$dir/postmaster.pid")"
  "$PG_BIN/psql" -h 127.0.0.1 -p "$P_POSTGRES" -U tokuly -d postgres -tAc "select 1 from pg_database where datname='tokuly'" | grep -q 1 \
    || "$PG_BIN/createdb" -h 127.0.0.1 -p "$P_POSTGRES" -U tokuly tokuly
}

# ClickHouse's users, written down (the server reads config.xml from its
# working directory; it names the users file): the backend's own account at its
# default password, and `default` without one for local tools. Without this the
# server has users of its own (none at all on macOS). A server started before
# these files existed keeps its own until it is restarted; `default` without a
# password is in both, and in compose.dev.yaml's, so `env` names that one.
clickhouse_users() {
  # The bounds the stack ships: its caches, no diagnostics tables, and what one query may use.
  mkdir -p "$DATA/clickhouse/config.d" "$DATA/clickhouse/users.d"
  cp "$REPO/infra/clickhouse/memory.xml" "$DATA/clickhouse/config.d/memory.xml"
  cp "$REPO/infra/clickhouse/users.xml" "$DATA/clickhouse/users.d/memory.xml"
  # No container holds this server, so its bound is said outright: 3/4 of the 3 GB compose.yaml gives it.
  # It is measured by the server's own memory: by default ClickHouse takes what its cgroup uses, which on a
  # development machine is every build and browser beside it, and refuses each query once those pass the bound.
  # Thread pools sized for one developer's few tables: the defaults (a schedule pool of 512 threads,
  # merge pools of 16, IO pools of 100) come to some 370 threads for a server that does nothing.
  # Idle threads are kept, not ended: on macOS every ended thread leaves 40 KB of its thread-local
  # storage behind, which came to 9 GB in six days with 8 kept.
  cat >"$DATA/clickhouse/config.xml" <<EOF
<clickhouse>
  <users_config>users.xml</users_config>
  <max_server_memory_usage>2415919104</max_server_memory_usage>
  <memory_worker_use_cgroup>0</memory_worker_use_cgroup>
  <max_thread_pool_size>256</max_thread_pool_size>
  <max_thread_pool_free_size>256</max_thread_pool_free_size>
  <background_schedule_pool_size>8</background_schedule_pool_size>
  <background_common_pool_size>4</background_common_pool_size>
  <background_move_pool_size>2</background_move_pool_size>
  <background_fetches_pool_size>2</background_fetches_pool_size>
  <background_message_broker_schedule_pool_size>2</background_message_broker_schedule_pool_size>
  <background_distributed_schedule_pool_size>2</background_distributed_schedule_pool_size>
  <max_io_thread_pool_size>16</max_io_thread_pool_size>
  <max_backups_io_thread_pool_size>2</max_backups_io_thread_pool_size>
  <max_active_parts_loading_thread_pool_size>4</max_active_parts_loading_thread_pool_size>
  <max_outdated_parts_loading_thread_pool_size>2</max_outdated_parts_loading_thread_pool_size>
  <max_parts_cleaning_thread_pool_size>4</max_parts_cleaning_thread_pool_size>
  <max_format_parsing_thread_pool_size>8</max_format_parsing_thread_pool_size>
</clickhouse>
EOF
  cat >"$DATA/clickhouse/users.xml" <<EOF
<clickhouse>
  <profiles><default/></profiles>
  <quotas><default/></quotas>
  <users>
    <default>
      <password></password>
      <networks><ip>127.0.0.1</ip><ip>::1</ip></networks>
      <profile>default</profile>
      <quota>default</quota>
      <access_management>1</access_management>
    </default>
    <$CLICKHOUSE_USER>
      <password>$CLICKHOUSE_PASSWORD</password>
      <networks><ip>127.0.0.1</ip><ip>::1</ip></networks>
      <profile>default</profile>
      <quota>default</quota>
      <access_management>1</access_management>
    </$CLICKHOUSE_USER>
  </users>
</clickhouse>
EOF
}

# The development basemap: two small archives from the newest planet build, made once (see the header).
make_tiles() {
  local d="$DATA/tiles" region="${TOKULY_DEV_TILES_REGION:-138.9,35.3,140.3,36.2}" t src day
  mkdir -p "$d"
  [ -s "$d/world.pmtiles" ] && [ -s "$d/region.pmtiles" ] && return 0
  # Builds are published daily and kept for about a week: walk back from today.
  for day in 0 1 2 3 4 5 6 7 8 9; do
    t=$(( $(date -u +%s) - day * 86400 ))
    src="https://build.protomaps.com/$(date -u -d "@$t" +%Y%m%d 2>/dev/null || date -u -r "$t" +%Y%m%d).pmtiles"
    curl -fsSI -m 20 -o /dev/null "$src" && break
    src=""
  done
  [ -n "$src" ] || { echo "  WARNING: no Protomaps planet build reachable: the map stays blank"; return 0; }
  echo "  making the development basemap from $src"
  [ -s "$d/world.pmtiles" ] || { "$BIN/pmtiles" extract "$src" "$d/world.pmtiles.partial" --maxzoom=6 >>"$LOGS/tiles-extract.log" 2>&1 \
    && mv "$d/world.pmtiles.partial" "$d/world.pmtiles" || echo "  WARNING: world.pmtiles could not be made (see $LOGS/tiles-extract.log)"; }
  [ -s "$d/region.pmtiles" ] || { "$BIN/pmtiles" extract "$src" "$d/region.pmtiles.partial" --bbox="$region" --maxzoom=15 >>"$LOGS/tiles-extract.log" 2>&1 \
    && mv "$d/region.pmtiles.partial" "$d/region.pmtiles" || echo "  WARNING: region.pmtiles could not be made (see $LOGS/tiles-extract.log)"; }
  rm -f "$d"/*.partial
}

up() {
  local callers=1
  install_bins
  echo "starting services (data: $DATA, logs: $LOGS)"
  up_postgres
  mkdir -p "$DATA/valkey" "$DATA/nats" "$DATA/rustfs" "$DATA/clickhouse" "$DATA/meili" "$DATA/mediamtx"
  start valkey valkey-server --port "$P_VALKEY" --bind 127.0.0.1 --dir "$DATA/valkey" --save 60 100 --appendonly no
  start nats "$BIN/nats-server" -a 127.0.0.1 -p "$P_NATS" -m "$P_NATS_HTTP" -js -sd "$DATA/nats"
  # Any origin may read: a web server of another port (a worktree's, `dev.sh web-here`) shows media
  # the API links on the shared web's origin, which forwards /media here, and a canvas, a Lottie
  # stamp or a video read through `fetch` need CORS for that. Objects still need a signature or the
  # media bucket's public-read policy.
  RUSTFS_ACCESS_KEY="$S3_ACCESS_KEY" RUSTFS_SECRET_KEY="$S3_SECRET_KEY" RUSTFS_CORS_ALLOWED_ORIGINS='*' \
    start rustfs "$BIN/rustfs" server --address "127.0.0.1:$P_S3" --console-enable \
    --console-address "127.0.0.1:$P_S3_CONSOLE" "$DATA/rustfs"
  running clickhouse || clickhouse_users
  (cd "$DATA/clickhouse" && start clickhouse "$BIN/clickhouse" server -- \
    --path="$DATA/clickhouse/" \
    --http_port="$P_CLICKHOUSE_HTTP" --tcp_port="$P_CLICKHOUSE_TCP" \
    --mysql_port=0 --postgresql_port=0 --interserver_http_port=0 --listen_host=127.0.0.1 \
    --logger.console=1 --logger.level=warning)
  # `--upgrade-db`: data of an earlier version is carried over, as MEILI_UPGRADE_DB does in compose.yaml.
  start meili "$BIN/meilisearch" --upgrade-db --http-addr "127.0.0.1:$P_MEILI" --master-key "$MEILI_KEY" \
    --db-path "$DATA/meili/data.ms" --dump-dir "$DATA/meili/dumps" --no-analytics --env development
  start mailpit "$BIN/mailpit" --smtp "127.0.0.1:$P_SMTP" --listen "127.0.0.1:$P_MAILPIT" --database "$DATA/mailpit.db"
  if api_port_taken; then callers=0; fi
  if [ "$callers" = 1 ] && { [ "${TOKULY_DEV_MEDIAMTX:-0}" = "1" ] || [ -f "${TOKULY_MEDIAMTX_CONFIG:-}" ]; }; then
    # The configuration the Compose stack ships, moved onto this machine: its
    # ports, the hook of the API running here, and a local recordings folder.
    mkdir -p "$RECORDINGS"
    calls_api mediamtx
    MTX_AUTHHTTPADDRESS="http://mediamtx:$LIVE_HOOK_SECRET@127.0.0.1:$P_API/hooks/live/auth" \
      MTX_HLSCDNSECRET="$LIVE_HOOK_SECRET" \
      MTX_APIADDRESS="127.0.0.1:$P_MEDIAMTX_API" \
      MTX_RTMPADDRESS="127.0.0.1:$P_MEDIAMTX_RTMP" MTX_SRTADDRESS="127.0.0.1:$P_MEDIAMTX_SRT" \
      MTX_HLSADDRESS="127.0.0.1:$P_MEDIAMTX_HLS" MTX_WEBRTCADDRESS="127.0.0.1:$P_MEDIAMTX_WEBRTC" \
      MTX_WEBRTCLOCALUDPADDRESS="127.0.0.1:$P_MEDIAMTX_ICE" MTX_PATHDEFAULTS_RECORDPATH="$RECORDINGS/%path/%s-%f" \
      start mediamtx "$BIN/mediamtx" "${TOKULY_MEDIAMTX_CONFIG:-$REPO/infra/mediamtx/mediamtx.yml}"
  fi
  if [ "$callers" = 1 ] && [ "${TOKULY_DEV_LIVEKIT:-1}" = "1" ]; then
    calls_api livekit
    start livekit "$BIN/livekit-server" --config-body "$(printf 'port: %s\nbind_addresses: ["127.0.0.1"]\nrtc:\n  tcp_port: %s\n  udp_port: %s\n  use_external_ip: false\nroom:\n  auto_create: false\nkeys:\n  %s: %s\nwebhook:\n  api_key: %s\n  urls:\n    - http://127.0.0.1:%s/spaces/livekit/webhook\nlogging:\n  level: info\n' \
      "$P_LIVEKIT" "$P_LIVEKIT_TCP" "$P_LIVEKIT_UDP" "$LIVEKIT_KEY" "$LIVEKIT_SECRET" "$LIVEKIT_KEY" "$P_API")"
  fi
  if [ "${TOKULY_DEV_TILES:-0}" = "1" ]; then
    make_tiles
    start tiles "$BIN/pmtiles" serve "$DATA/tiles" --interface 127.0.0.1 --port "$P_TILES" --cors '*' --public-url "http://localhost:$P_WEB/tiles"
  fi
  if [ "$callers" = 1 ] && [ "${TOKULY_DEV_EDGE:-0}" = "1" ]; then
    # The Compose stack's edge, its services moved onto this machine.
    mkdir -p "$DATA/edge"
    XDG_DATA_HOME="$DATA/edge" XDG_CONFIG_HOME="$DATA/edge" TOKULY_SITE_ADDRESS=":$P_EDGE" \
      TOKULY_EDGE_API="127.0.0.1:$P_API" TOKULY_EDGE_REALTIME="127.0.0.1:$P_RT_WS" \
      TOKULY_EDGE_STORAGE="127.0.0.1:$P_S3" TOKULY_EDGE_TILES="127.0.0.1:$P_TILES" \
      TOKULY_EDGE_WEB="127.0.0.1:$P_WEB" TOKULY_EDGE_MAP_ASSETS="$DATA/map-assets" \
      start edge "$BIN/caddy" run --config "$REPO/infra/caddy/Caddyfile" --adapter caddyfile
  fi
  wait_port valkey "$P_VALKEY" || true
  wait_port nats "$P_NATS" || true
  wait_port rustfs "$P_S3" || true
  wait_port clickhouse "$P_CLICKHOUSE_HTTP" || true
  wait_port meili "$P_MEILI" || true
  curl -fsS "http://127.0.0.1:$P_CLICKHOUSE_HTTP/" --data-binary "CREATE DATABASE IF NOT EXISTS tokuly" >/dev/null 2>&1 || true
  if [ "$callers" = 0 ]; then
    echo "infra.sh: port $P_API is to be the API's, but another program answers there. What calls the API (MediaMTX, LiveKit, the edge) was not started; the rest is up. Give the API another port, here as P_API in $DEV_HOME/ports.env and there as TOKULY_API_LISTEN" >&2
    return 1
  fi
  echo "infrastructure is up. Load the matching settings with:  eval \"\$(tools/dev/infra.sh env)\""
}

down() {
  for s in edge tiles livekit mediamtx mailpit meili clickhouse rustfs nats valkey postgres; do stop "$s" || true; done
}

status() {
  if [ -x "$PG_BIN/pg_isready" ] && postgres_alive; then
    echo "postgres    up   :$P_POSTGRES ($(ask_postgres "show max_connections" 2>/dev/null || echo "?") connections at most; in use: $(postgres_holders 2>/dev/null | grep . || echo none))"
  else
    echo "postgres    down"
  fi
  for s in valkey nats rustfs clickhouse meili mailpit mediamtx livekit tiles edge; do
    if running "$s"; then printf "%-11s up   pid %s\n" "$s" "$(cat "$RUN/$s.pid")"; else printf "%-11s down\n" "$s"; fi
  done
}

# Asked every few seconds by what keeps the services up (tools/agent/machine/process-compose.yaml).
answers() {
  local service silent="" services="valkey:$P_VALKEY nats:$P_NATS rustfs:$P_S3 clickhouse:$P_CLICKHOUSE_HTTP meili:$P_MEILI mailpit:$P_MAILPIT"
  [ "${TOKULY_DEV_LIVEKIT:-1}" != 1 ] || services+=" livekit:$P_LIVEKIT"
  [ "${TOKULY_DEV_MEDIAMTX:-0}" != 1 ] || services+=" mediamtx:$P_MEDIAMTX_API"
  [ "${TOKULY_DEV_TILES:-0}" != 1 ] || services+=" tiles:$P_TILES"
  [ "${TOKULY_DEV_EDGE:-0}" != 1 ] || services+=" edge:$P_EDGE"
  postgres_alive || silent=" postgres"
  for service in $services; do "$REPO/tools/dev/port-open" "${service#*:}" || silent+=" ${service%%:*}"; done
  [ -z "$silent" ] || { echo "no answer from:$silent"; return 1; }
}

# Fails where the stack names a version this script cannot install.
versions() {
  local name platform fine=0
  printf '%-15s %-14s %s\n' "" stack here
  for name in nats-server meilisearch rustfs clickhouse mailpit mediamtx livekit-server pmtiles caddy; do
    printf '%-15s %-14s %s\n' "$name" "$(stack_version "$name")" "$(installed_version "$name" | grep . || echo -)"
  done
  for platform in linux-amd64 darwin-arm64; do
    PLATFORM=$platform release_sha256 livekit-server >/dev/null || fine=1
  done
  return "$fine"
}

print_env() {
  cat <<EOF
export TOKULY_DATABASE_URL="postgres://tokuly@127.0.0.1:$P_POSTGRES/tokuly"
export TOKULY_VALKEY_URL="redis://127.0.0.1:$P_VALKEY"
export TOKULY_NATS_URL="nats://127.0.0.1:$P_NATS"
export TOKULY_S3_ENDPOINT="http://127.0.0.1:$P_S3"
export TOKULY_S3_PUBLIC_ENDPOINT="http://127.0.0.1:$P_S3"
export TOKULY_S3_ACCESS_KEY="$S3_ACCESS_KEY"
export TOKULY_S3_SECRET_KEY="$S3_SECRET_KEY"
export TOKULY_CLICKHOUSE_URL="http://127.0.0.1:$P_CLICKHOUSE_HTTP"
export TOKULY_CLICKHOUSE_USER="default"
export TOKULY_CLICKHOUSE_PASSWORD=""
export TOKULY_MEILI_URL="http://127.0.0.1:$P_MEILI"
export TOKULY_MEILI_KEY="$MEILI_KEY"
export TOKULY_SMTP_URL="smtp://127.0.0.1:$P_SMTP"
export TOKULY_LIVEKIT_URL="http://127.0.0.1:$P_LIVEKIT"
export TOKULY_LIVEKIT_PUBLIC_URL="ws://127.0.0.1:$P_LIVEKIT"
export TOKULY_LIVEKIT_API_KEY="$LIVEKIT_KEY"
export TOKULY_LIVEKIT_API_SECRET="$LIVEKIT_SECRET"
export TOKULY_SECRET="\${TOKULY_SECRET:-dev-secret-dev-secret-dev-secret-dev-secret}"
EOF
  # With the rest of this machine's data: by default it is a path below wherever the API was started, and
  # the weights (half a gigabyte) are fetched even while no runtime can use them.
  echo "export TOKULY_MEDIA_CUTOUT_MODELS=\"$DEV_HOME/models/cutout\""
  # The cut-out and the screening of uploads, where `install` set up ONNX Runtime. Without it the
  # cut-out is unavailable and screening is off (public uploads would wait for it for ever).
  if [ -e "$ONNXRUNTIME/libonnxruntime.so" ]; then
    cat <<EOF
export TOKULY_MEDIA_CUTOUT_ONNXRUNTIME="$ONNXRUNTIME/libonnxruntime.so"
export TOKULY_MEDIA_SCREENING_ONNXRUNTIME="$ONNXRUNTIME/libonnxruntime.so"
export TOKULY_MEDIA_SCREENING_MODELS="$DEV_HOME/models/screening"
export LD_LIBRARY_PATH="$ONNXRUNTIME\${LD_LIBRARY_PATH:+:\$LD_LIBRARY_PATH}"
EOF
  else
    echo 'export TOKULY_MEDIA_SCREENING_DEVICE="off"'
  fi
  # Live streams, only while a media server is there to follow (started here
  # with TOKULY_DEV_MEDIAMTX=1, or the `live` profile of compose.dev.yaml).
  if [ "${TOKULY_DEV_MEDIAMTX:-0}" = "1" ] || running mediamtx; then
    cat <<EOF
export TOKULY_MEDIAMTX_API_URL="http://127.0.0.1:$P_MEDIAMTX_API"
export TOKULY_LIVE_HOOK_SECRET="$LIVE_HOOK_SECRET"
export TOKULY_MEDIAMTX_API_SECRET="$MEDIAMTX_API_SECRET"
export TOKULY_LIVE_RTMP_URL="rtmp://127.0.0.1:$P_MEDIAMTX_RTMP"
export TOKULY_LIVE_SRT_URL="srt://127.0.0.1:$P_MEDIAMTX_SRT"
export TOKULY_LIVE_WHIP_URL="http://127.0.0.1:$P_MEDIAMTX_WEBRTC"
export TOKULY_LIVE_WHEP_URL="http://127.0.0.1:$P_MEDIAMTX_WEBRTC"
export TOKULY_LIVE_HLS_URL="http://127.0.0.1:$P_MEDIAMTX_HLS"
export TOKULY_LIVE_RECORDINGS_DIR="$RECORDINGS"
EOF
  fi
}

case "${1:-}" in
  install) UPDATE=1; install_bins ;;
  up) up ;;
  down) down ;;
  restart)
    stop "${2:?service}"
    # Where process-compose looks after the services (tools/agent/machine/dev.sh), it starts this one too, with the
    # settings the others have.
    if running process-compose; then "$REPO/tools/agent/machine/dev.sh" infra; else up; fi ;;
  status) status ;;
  answers) answers ;;
  env) print_env ;;
  versions) versions ;;
  *) sed -n '2,16p' "$0" | sed 's/^# \{0,1\}//'; exit 1 ;;
esac
