#!/usr/bin/env bash
# The shared dev API built here from origin/main, without CI: the Backend image workflow no longer
# runs per push, and the Docker VM that dev-api-from-ci.sh needs is off (its 8 GB is outside the
# memory budget). Fetches, checks out origin/main in a worktree of its own ($TOKULY_DEV_HOME/wt/dev-api),
# builds the server binary there (one more big compilation: it waits for memory in `rustc-gate` by
# itself, and at most one of these runs at a time), puts it in place with `mv` and restarts the API.
# It is current when the binary was built from a commit that includes main's last backend or proto
# change; otherwise the watchdog starts this, and an agent runs it by hand after merging a backend
# change. Takes about a quarter of an hour (a minute when nothing changed since the last build).
#   tools/agent/machine/dev-api-build.sh [--force]
# The build goes to target/dev-api, not target/main (the gate refuses agents there); the result is
# moved to target/main/debug/tokuly, where dev.sh looks. Its mtime is set to the commit time of the
# last backend change in it, which is what the watchdog compares; run/dev-api.sha names the commit.
# Restart: when keepalive runs, the API is stopped with `dev.sh api-stop` and keepalive starts it
# again on the new binary (so it is keepalive's child, not this script's); otherwise `dev.sh api`
# does. Migrations are applied by the API's start, as for `dev.sh api`; the database is kept.
set -euo pipefail
here=$(dirname "$(readlink -f "$0")")
repo=$(git -C "$here" rev-parse --show-toplevel)
home=${TOKULY_DEV_HOME:-$HOME/tokuly-dev}
run="$home/run"
mkdir -p "$run" "$home/wt" "$home/target/main/debug"
export PATH="$HOME/.cargo/bin:/opt/.cargo/bin:$PATH"
say() { echo "$(date '+%F %T') dev-api-build: $*"; }

exec 8>"$run/dev-api-build.lock"
flock -n 8 || { say "another build is running; nothing to do"; exit 0; }

git -C "$repo" fetch -q origin main
sha=$(git -C "$repo" rev-parse origin/main)
last=$(git -C "$repo" log -1 --format=%H "$sha" -- backend proto ':!*.md')
bin="$home/target/main/debug/tokuly"
built=$(cat "$run/dev-api.sha" 2>/dev/null || true)
if [ "${1:-}" != --force ] && [ -x "$bin" ] && [ -n "$built" ] \
  && git -C "$repo" merge-base --is-ancestor "$last" "$built" 2>/dev/null; then
  say "the API is built from ${built:0:8}, which has main's last backend change (${last:0:8}); nothing to do"
  echo "dev API now runs ${built:0:8}"
  exit 0
fi

wt="$home/wt/dev-api"
if [ -e "$wt/.git" ]; then git -C "$wt" checkout -q --detach -f "$sha"; else git -C "$repo" worktree add -q --detach "$wt" "$sha"; fi
say "building ${sha:0:8}"
(cd "$wt/backend" && CARGO_TARGET_DIR="$home/target/dev-api" CARGO_INCREMENTAL=0 cargo build -p tokuly-server --bin tokuly)

# As a UTC time, the one form both GNU and BSD touch take.
changed=$(TZ=UTC git -C "$repo" log -1 --date=format-local:%Y-%m-%dT%H:%M:%SZ --format=%cd "$sha" -- backend proto ':!*.md')
cp -f "$home/target/dev-api/debug/tokuly" "$bin.new"
chmod +x "$bin.new"
touch -d "$changed" "$bin.new"
mv -f "$bin.new" "$bin"
echo "$sha" > "$run/dev-api.sha.new" && mv -f "$run/dev-api.sha.new" "$run/dev-api.sha"

healthy() { [ "$(curl -s -m 10 -o /dev/null -w '%{http_code}' http://127.0.0.1:58081/healthz)" = 200 ]; }
old_pid=$(cat "$run/api.pid" 2>/dev/null || echo 0)
if ! ( flock -n 9 ) 9>"$run/keepalive.lock"; then
  say "keepalive runs: stopping the API, it starts it again on the new binary"
  "$here/dev.sh" api-stop 8>&-
  for _ in $(seq 1 48); do
    [ "$(cat "$run/api.pid" 2>/dev/null || echo 0)" != "$old_pid" ] && healthy && break
    sleep 5
  done
fi
if ! { [ "$(cat "$run/api.pid" 2>/dev/null || echo 0)" != "$old_pid" ] && healthy; }; then
  say "starting the API with dev.sh api"
  "$here/dev.sh" api 8>&-
fi
healthy || { say "the API does not answer /healthz after the restart (logs/tokuly.log)"; exit 1; }
echo "dev API now runs ${sha:0:8}"
