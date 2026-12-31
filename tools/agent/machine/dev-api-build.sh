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
# `dev.sh api` then starts the API again on it and waits until it answers. Its start applies the migrations;
# the database is kept. Then the main checkout is pulled (pull-main.sh), so the shared app is of the API's version.
set -euo pipefail
case "${1:-}" in
  '' | --force) ;;
  *) sed -n '2,/^set -euo/p' "$0" | sed '$d; s/^# \{0,1\}//'; [ "$1" = --help ] || [ "$1" = -h ]; exit ;;
esac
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
# On main also when there is nothing to build: no checkout with old tools is left behind.
wt="$home/wt/dev-api"
if [ -e "$wt/.git" ]; then git -C "$wt" checkout -q --detach -f "$sha"; else git -C "$repo" worktree add -q --detach "$wt" "$sha"; fi
bin="$home/target/main/debug/tokuly"
built=$(cat "$run/dev-api.sha" 2>/dev/null || true)
if [ "${1:-}" != --force ] && [ -x "$bin" ] && [ -n "$built" ] \
  && git -C "$repo" merge-base --is-ancestor "$last" "$built" 2>/dev/null; then
  say "the API is built from ${built:0:8}, which has main's last backend change (${last:0:8}); nothing to do"
  echo "dev API now runs ${built:0:8}"
  exit 0
fi

say "building ${sha:0:8}"
target="$home/target/dev-api"
messages=$(mktemp); trap 'rm -f "$messages"' EXIT
(cd "$wt/backend" && CARGO_TARGET_DIR="$target" CARGO_INCREMENTAL=0 \
  cargo build -p tokuly-server --bin tokuly --message-format=json-render-diagnostics >"$messages")

# cargo keeps every version of every crate it ever built, 7 GB after ten days. It names what this build is made of,
# new or not, but for the program itself, which it names by its second name (a hard link; a copy on macOS): the rest goes.
remove_unused_builds() (
  export LC_ALL=C
  builds="$target/debug/build"
  # <crate>/<hash> of each
  units() { sed -n "s|^$builds/\([^/]*/[^/]*\).*|\1|p" | sort -u; }
  used=$({ jq -r '(.filenames // [])[], .out_dir // empty' "$messages"; find "$builds/tokuly-server" -name tokuly -type f -exec cmp -s {} "$target/debug/tokuly" \; -print; } | units)
  grep -q '^tokuly-server/' <<<"$used" || return 1
  unused=$(comm -13 <(echo "$used") <(find "$builds" -mindepth 2 -maxdepth 2 | units))
  [ -n "$unused" ] || return 0
  while read -r unit; do rm -rf "${builds:?}/${unit:?}"; done <<<"$unused"
  find "$builds" -mindepth 1 -maxdepth 1 -type d -empty -delete
  say "removed $(wc -l <<<"$unused" | tr -d ' ') builds that this one does not use"
)
remove_unused_builds || say "FAIL the builds of before could not be told from this one's: nothing removed"

# As a UTC time, the one form both GNU and BSD touch take.
changed=$(TZ=UTC git -C "$repo" log -1 --date=format-local:%Y-%m-%dT%H:%M:%SZ --format=%cd "$sha" -- backend proto ':!*.md')
cp -f "$home/target/dev-api/debug/tokuly" "$bin.new"
chmod +x "$bin.new"
touch -d "$changed" "$bin.new"
mv -f "$bin.new" "$bin"
echo "$sha" > "$run/dev-api.sha.new" && mv -f "$run/dev-api.sha.new" "$run/dev-api.sha"

"$here/dev.sh" api
# The shared web and Metro serve main: they follow, or the app is of a version this API refuses.
"$here/../pull-main.sh" || echo "dev-api-build: the main checkout did not follow, see above" >&2
echo "dev API now runs ${sha:0:8}"
