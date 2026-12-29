#!/usr/bin/env bash
# The places that belong to the checkout you are in, so that two agents on one machine never write
# the same file: nobody makes up a path, everybody asks for it here.
#   scratch.sh               prints the checkout's own folder for temporary files (made when missing;
#                            git ignores it): notes, logs, screenshots, scripts, settings files
#   eval "$(scratch.sh env)" the settings a shell needs in this checkout: TOKULY_SCRATCH (that folder),
#                            CARGO_TARGET_DIR (its build directory), the backing services' addresses
#                            (tools/dev/infra.sh env) and where the browser tests find the mail and
#                            the database (the checkout's own while its API runs, else the shared
#                            one's). One line at the start of a command, instead of a settings
#                            file kept somewhere.
#   scratch.sh name          the checkout's name on this machine: a slot's or worktree's folder name under
#                            $TOKULY_DEV_HOME/wt, else the folder's name with a number from its path
#   scratch.sh drop          when the work is done: stops the checkout's own servers and removes what they made
#                            (`dev.sh api-here-stop <name> --drop`), then deletes the folder and the build directory
# What is shared on purpose is not here: the emulator, the build slots and the servers of
# `dev.sh api|web|metro` have locks of their own.
set -euo pipefail
top=$(git rev-parse --show-toplevel)
top=$(cd "$top" && pwd -P)
home=${TOKULY_DEV_HOME:-$HOME/tokuly-dev}
real_home=$(cd "$home" 2>/dev/null && pwd -P || echo "$home")

name=${top##*/}
if [ "$top" != "$real_home/wt/$name" ]; then
  # Two clones may have folders of the same name.
  name=$name-$(printf %s "$top" | cksum | cut -d' ' -f1)
fi
scratch=$top/.dev/scratch
target=$home/target/$name

case "${1:-}" in
  '')
    mkdir -p "$scratch"
    echo "$scratch" ;;
  name) echo "$name" ;;
  env)
    mkdir -p "$scratch"
    "$top/tools/dev/infra.sh" env
    printf 'export TOKULY_DEV_HOME=%q TOKULY_SCRATCH=%q\n' "$home" "$scratch"
    printf 'export CARGO_TARGET_DIR=%q CARGO_INCREMENTAL=0\n' "$target"
    # shellcheck disable=SC1091
    [ -f "$home/ports.env" ] && . "$home/ports.env"
    printf 'export TOKULY_MAILPIT_URL=http://127.0.0.1:%s\n' "${P_MAILPIT:-8025}"
    # The database some specs, flows and the screenshot gallery read and write: of the checkout's own
    # server (`dev.sh api-here`) while it runs, else the shared API's.
    database=tokuly_dev
    if pid=$(cat "$home/run/api-$name.pid" 2>/dev/null) && kill -0 "$pid" 2>/dev/null; then
      database=$(sed -n 's/^database=//p' "$home/run/$name.server" 2>/dev/null)
      # Where the tests' stand-in of the fediverse posts to (apps/web/e2e/fediverse.ts).
      printf 'export TOKULY_E2E_API_URL=http://localhost:%s\n' "$(sed -n 's/^port=//p' "$home/run/$name.server" 2>/dev/null)"
    fi
    printf 'export TOKULY_E2E_DATABASE_URL="${TOKULY_DATABASE_URL%%/*}/%s"\n' "${database:-tokuly_dev}"
    cat <<'SH'
ulimit -n 65536 2>/dev/null || true
SH
    ;;
  drop)
    [ "$name" != dev-api ] || { echo "scratch.sh: target/dev-api is the shared API's build" >&2; exit 1; }
    for claimed in "$home"/run/*.checkout; do
      [ -f "$claimed" ] && [ "$(cat "$claimed")" = "$(git rev-parse --show-toplevel)" ] || continue
      server=${claimed##*/}
      "$top/tools/agent/machine/dev.sh" api-here-stop "${server%.checkout}" --drop
    done
    rm -rf "$scratch" "$target"
    echo "deleted $scratch and $target" ;;
  *) echo "usage: scratch.sh [name | env | drop]" >&2; exit 2 ;;
esac
