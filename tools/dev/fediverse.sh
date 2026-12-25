#!/usr/bin/env bash
# Tokuly beside a real Mastodon and a real Misskey (tools/dev/fediverse/compose.yaml), to see what they make
# of each other. Needs Docker with 8 GB of memory and 12 GB of disk. docs/develop/testing.md, "Against a real
# Mastodon and Misskey".
#   TOKULY_BIN=<your build>/debug/tokuly tools/dev/fediverse.sh up
#   tools/dev/fediverse.sh walk [mastodon|misskey] [<step>...]   goes through what they do to each other, line by line
#   tools/dev/fediverse.sh compose <...>      any docker compose command (logs tokuly, stop mastodon, ...)
#   tools/dev/fediverse.sh down               removes the containers, the volumes and the network; --images the images too
set -euo pipefail
here=$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)
top=$(cd "$here/../.." && pwd)
export FEDIVERSE_STATE=${FEDIVERSE_STATE:-$top/.dev/fediverse}
compose() { docker compose -f "$here/fediverse/compose.yaml" "$@"; }

case "${1:-}" in
  up)
    : "${TOKULY_BIN:?set it to the tokuly binary of your build}"
    mkdir -p "$FEDIVERSE_STATE"
    # Mastodon wants secrets of its own; these are for a server that lasts until `down`.
    [ -f "$FEDIVERSE_STATE/mastodon.env" ] || {
      key=$FEDIVERSE_STATE/vapid.pem
      openssl ecparam -name prime256v1 -genkey -noout -out "$key"
      url64() { base64 -w0 | tr '+/' '-_'; }
      printf '%s=%s\n' SECRET_KEY_BASE "$(openssl rand -hex 64)" \
        ACTIVE_RECORD_ENCRYPTION_DETERMINISTIC_KEY "$(openssl rand -hex 16)" \
        ACTIVE_RECORD_ENCRYPTION_KEY_DERIVATION_SALT "$(openssl rand -hex 16)" \
        ACTIVE_RECORD_ENCRYPTION_PRIMARY_KEY "$(openssl rand -hex 16)" \
        VAPID_PRIVATE_KEY "$(openssl ec -in "$key" -outform DER 2>/dev/null | tail -c +8 | head -c 32 | url64)" VAPID_PUBLIC_KEY "$(openssl ec -in "$key" -pubout -outform DER 2>/dev/null | tail -c 65 | url64)" >"$FEDIVERSE_STATE/mastodon.env"
    }
    compose up -d --wait ;;
  compose) shift; TOKULY_BIN=${TOKULY_BIN:-/dev/null} compose "$@" ;;
  walk) shift; TOKULY_BIN=${TOKULY_BIN:-/dev/null} exec node "$here/fediverse/walk.mjs" "$@" ;;
  down)
    TOKULY_BIN=${TOKULY_BIN:-/dev/null} compose down -v --remove-orphans ${2:+--rmi all}
    rm -rf "$FEDIVERSE_STATE" ;;
  *) echo "usage: fediverse.sh up | walk [mastodon|misskey] [<step>...] | compose <...> | down [--images]" >&2; exit 2 ;;
esac
