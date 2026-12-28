# shellcheck shell=bash
# The shared servers and the guards are looked after by process-compose
# (https://github.com/F1bonacc1/process-compose, Apache-2.0): it starts what process-compose.yaml describes,
# asks whether it answers, starts it again when it ends or goes silent, and keeps its logs. This is what
# dev.sh, keepalive.sh and env-check.sh (which source it, after machine.sh) need for that: the program at one
# pinned version, its start, and the questions they ask it. Fits bash 3.2 (macOS).
#   run/process-compose.sock   its only door: a socket file of this user, no port
#   logs/process-compose.log   what it started, what ended and with which code (-1: by a signal)
SERVERS_DIR=$(cd "$(dirname "$(readlink -f "${BASH_SOURCE[0]}")")" && pwd)
# shellcheck source=tools/lib/sha256.sh
. "$SERVERS_DIR/../../lib/sha256.sh"
SERVERS_VERSION=1.130.0
SERVERS_BIN=$MACHINE_HOME/bin/process-compose-$SERVERS_VERSION
# The web's port is $TOKULY_DEV_HOME/ports.env's, or 53000 (tools/dev/infra.sh reads the file too).
# shellcheck disable=SC1091
[ -f "$MACHINE_HOME/ports.env" ] && . "$MACHINE_HOME/ports.env"
: "${P_WEB:=53000}"

# Downloads process-compose where this version is missing; only the build whose checksum stands here.
servers_install() {
  local build sum dir
  [ ! -x "$SERVERS_BIN" ] || return 0
  case "$(uname -s)-$(uname -m)" in
    Linux-x86_64) build=linux_amd64 sum=b95b4f5285824252dbc57bad847d44c87abf9e14e2d5f8eb4e530d526c792504 ;;
    Darwin-arm64) build=darwin_arm64 sum=a25a32ef5736efe34ed6f18829b63479782654e9dadc9a11fe1fa11e7d4a2b29 ;;
    *) echo "servers.sh: no process-compose for $(uname -s) $(uname -m)" >&2; return 1 ;;
  esac
  mkdir -p "$MACHINE_HOME/bin"
  dir=$(mktemp -d "$MACHINE_HOME/bin/.process-compose.XXXXXX") || return 1
  if curl -fsSL --retry 3 -o "$dir/archive" \
      "https://github.com/F1bonacc1/process-compose/releases/download/v$SERVERS_VERSION/process-compose_$build.tar.gz" &&
    verify_sha256 "$sum" "$dir/archive" &&
    tar -xzf "$dir/archive" -C "$dir" process-compose; then
    mv -f "$dir/process-compose" "$SERVERS_BIN"
  else
    echo "servers.sh: process-compose $SERVERS_VERSION could not be fetched, or is not the build whose checksum is written here" >&2
  fi
  rm -rf "${dir:?}"
  [ -x "$SERVERS_BIN" ]
}

# Its places. It reads no `.env` of the directory it is called from, and no settings of the user's own.
servers_places() {
  export PC_SOCKET_PATH=$MACHINE_HOME/run/process-compose.sock PC_LOG_FILE=$MACHINE_HOME/logs/process-compose.log \
    PC_CLIENT_LOG_FILE=/dev/null PC_LOG_NO_COLOR=1 PC_DISABLE_DOTENV=1 PROC_COMP_CONFIG=$SERVERS_DIR
}
servers_ask() (servers_places; exec "$SERVERS_BIN" "$@") # arguments…
servers_running() { recorded_pid process-compose >/dev/null; }
# "status health restarts" of one, as `Running Ready 0` or `Restarting - 3`; nothing when process-compose
# does not answer.
server_state() { # name
  servers_ask process list -o wide 2>/dev/null | awk -v name="$1" '
    $2 == name {print $4, ($(NF - 2) == "Ready" && $(NF - 3) != "Not" ? "Ready" : "-"), $(NF - 1)}'
}
# Whether process-compose looks after it now: it runs, is being started, or waits for its next start.
server_kept() { case "$(server_state "$1")" in Running* | Launch* | Restarting* | Pending* | Queued* | Terminating*) return 0 ;; *) return 1 ;; esac; }

# Starts the servers named, or all of them; what is looked after already is left alone. One start at a time.
servers_start() ( # [name…]
  servers_install || exit 1
  mkdir -p "$MACHINE_HOME/run" "$MACHINE_HOME/logs"
  exec 5>"$MACHINE_HOME/run/servers.lock"; flock 5
  if ! servers_running; then servers_launch "$@"; exit; fi
  [ $# -gt 0 ] || { servers_ask namespace start default >/dev/null; exit; }
  status=0
  for name in "$@"; do server_kept "$name" || servers_ask process start "$name" >/dev/null || status=1; done
  exit "$status"
)
servers_launch() { # [name…]
  local variable log=$MACHINE_HOME/logs/process-compose.log
  # What it is started with stays with the servers for as long as it runs: nothing of the checkout whose
  # shell this is (`scratch.sh env`) goes along.
  for variable in ${!TOKULY_@} CARGO_TARGET_DIR CARGO_INCREMENTAL CI; do
    case "$variable" in
      TOKULY_DEV_HOME | TOKULY_REPO | TOKULY_DEV_OOM_ADJ | TOKULY_DEV_LIVEKIT | TOKULY_DEV_TILES_REGION | TOKULY_MEMGUARD_*) ;;
      *) unset "$variable" ;;
    esac
  done
  export SERVERS_DIR P_WEB TOKULY_DEV_HOME=$MACHINE_HOME
  [ ! -f "$log" ] || mv -f "$log" "$log.1" # it begins a new file at each start
  # It asks GitHub for a newer release at every start and has no setting against that (the whole of what it
  # sends by itself): it gets a proxy that is not there, which dev.sh takes away again from what it starts.
  servers_places
  HTTPS_PROXY=http://127.0.0.1:0 "$SERVERS_DIR/../../dev/detached" "$SERVERS_BIN" up -t=false \
    -f "$SERVERS_DIR/process-compose.yaml" "$@" >/dev/null 2>&1 </dev/null &
  echo $! >"$MACHINE_HOME/run/process-compose.pid"
  LC_ALL=C ps -o lstart= -p $! 2>/dev/null | tr -s ' ' >"$MACHINE_HOME/run/process-compose.start"
  # Below the builds in the OOM killer's order, and so is what it starts; where the machine allows it.
  [ ! -w "/proc/$!/oom_score_adj" ] || echo "${TOKULY_DEV_OOM_ADJ:--500}" 2>/dev/null >"/proc/$!/oom_score_adj" || true
  for _ in $(seq 100); do
    servers_ask project state >/dev/null 2>&1 && return
    servers_running || break
    sleep 0.2
  done
  echo "process-compose did not start: $log" >&2
  return 1
}
# Ends process-compose and what it looks after; the backing services stay (process-compose.yaml).
servers_end() { ! servers_running || servers_ask down; }
