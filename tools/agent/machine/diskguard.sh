#!/usr/bin/env bash
# Keeps the disk from filling up while many agents build: under the threshold, removes build
# outputs that nothing has touched for a while from the build directories (cargo rebuilds them
# when they are needed again, mostly from the shared cache). Start after a reboot:
#   tools/dev/detached tools/agent/machine/diskguard.sh >> $TOKULY_DEV_HOME/logs/diskguard.log 2>&1 &
# A build directory keeps each crate's outputs in
# debug/build/<crate>/<hash>/: whole <hash> directories go, oldest first,
# then incremental state; never the main checkout's API binary (target/main/debug/tokuly).
#
# On a machine whose disk is a virtual one that grows on a host's drive (WSL2), `df /home` shows
# the virtual disk's limit, not what the host has left, and deleting a file does not give its
# space back to the host: only space already used inside is used again. Two settings for that:
#   DISKGUARD_HOST_PATH    where the host's drive is mounted (WSL2: /mnt/<letter>): the free
#                          space is then the smaller of the two;
#   DISKGUARD_TARGETS_MAX_GB  the build directories together stay under this, so the virtual
#                          disk stops growing however much room `df /home` shows.
#
# Apart from that, always: every rebuild of a crate leaves the earlier build beside the new one
# (a crate with five test programs leaves about 1 GB per edit) and cargo never removes them. Every
# ten minutes the earlier builds of each output go, in busy build directories too: the two newest
# of each stay, and nothing touched in the last 30 minutes goes.
# With --dry-run it removes nothing and says what it would remove; --list-earlier prints those builds.
# A machine keeps its own values in $TOKULY_DEV_HOME/diskguard.env (lines of NAME=value).
# shellcheck source=tools/agent/machine/machine.sh
. "$(dirname "$(readlink -f "$0")")/machine.sh"
DRY=; [ "${1:-}" = --dry-run ] && DRY=1
# shellcheck disable=SC1091
[ -r "${TOKULY_DEV_HOME:-$HOME/tokuly-dev}/diskguard.env" ] && . "${TOKULY_DEV_HOME:-$HOME/tokuly-dev}/diskguard.env"
THRESHOLD_GB=${DISKGUARD_THRESHOLD_GB:-25}
TARGETS_MAX_GB=${DISKGUARD_TARGETS_MAX_GB:-0}
HOST_PATH=${DISKGUARD_HOST_PATH:-}
TARGETS="${TOKULY_DEV_HOME:-$HOME/tokuly-dev}/target"
free_gb() {
  local here host
  here=$(disk_free_gb "$(data_volume)")
  [ -n "$HOST_PATH" ] && host=$(disk_free_gb "$HOST_PATH")
  if [ -n "${host:-}" ] && [ "$host" -lt "$here" ]; then echo "$host"; else echo "$here"; fi
}
targets_gb() { dir_gb "$TARGETS"; }
# Too little room, or the build directories over their limit.
tight() {
  [ "$(free_gb)" -lt "$THRESHOLD_GB" ] && return 0
  [ "$TARGETS_MAX_GB" -gt 0 ] && [ "$(targets_gb)" -gt "$TARGETS_MAX_GB" ]
}
state() {
  if [ "$TARGETS_MAX_GB" -gt 0 ]; then echo "$(free_gb) GB free, build directories $(targets_gb) of ${TARGETS_MAX_GB} GB"
  else echo "$(free_gb) GB free"; fi
}
# Build directories a running cargo or rustc writes to: an old output there may still be
# linked into the build in progress, so they are left alone.
idle_targets() {
  local busy
  busy=$(proc_matching "$TARGETS/" | grep -oE "$TARGETS/[^/ ]+" | sort -u)
  for d in "$TARGETS"/*/; do
    d=${d%/}
    grep -qxF "$d" <<<"$busy" || echo "$d"
  done
}
# Earlier builds of the same output, of this workspace's crates only (a dependency has several
# builds side by side that are all in use): in debug/build/<crate>/ each <hash> directory holds one
# output, named <name>-<hash>[.ext] in its out/; of each name the two newest stay. A build is as old as its
# out/: cargo builds again in place, which leaves the date of the <hash> directory at the first build.
earlier_builds() {
  local crate hash name
  for crate in "$TARGETS"/*/debug/build/tokuly-*/; do
    for hash in "$crate"*/; do
      hash=${hash%/}
      name=$(largest_file "$hash/out" | sed -E 's/-[0-9a-f]{16}//')
      [ -n "$name" ] && printf '%s\t%s\t%s\n' "$(mtime "$hash/out")" "$name" "$hash"
    done | sort -rn | awk -F'\t' -v old="$(($(date +%s) - 1800))" '++seen[$2] > 2 && $1 < old { print $3 }'
  done
}
prune_earlier() {
  local before earlier n
  before=$(targets_gb)
  earlier=$(earlier_builds)
  [ -n "$earlier" ] || return 0
  n=$(wc -l <<<"$earlier" | tr -d ' ')
  if [ -n "$DRY" ]; then echo "$(date '+%F %T') would remove $n earlier builds, $(tr '\n' '\0' <<<"$earlier" | xargs -0 du -sck | awk '$2 == "total" {k+=$1} END {printf "%.1f", k / 1048576}') of ${before} GB:"; sed "s|^$TARGETS/|  |" <<<"$earlier"; return; fi
  tr '\n' '\0' <<<"$earlier" | xargs -0 rm -rf
  echo "$(date '+%F %T') removed $n earlier builds: build directories ${before} GB, now $(targets_gb) GB"
}
# What `find <arguments>` finds goes.
clear_found() { if [ -n "$DRY" ]; then find "$@" 2>/dev/null; else find "$@" -exec rm -rf {} + 2>/dev/null; fi; }
# The builds of any crate in build directory <target> in which nothing was written for <age> minutes.
clear_builds() { # target age
  local hash
  find "$1"/debug/build -mindepth 2 -maxdepth 2 -type d -mmin +"$2" 2>/dev/null | while IFS= read -r hash; do
    [ -z "$(find "$hash" -mindepth 1 -maxdepth 1 ! -mmin +"$2" 2>/dev/null)" ] || continue
    if [ -n "$DRY" ]; then echo "  $hash"; else rm -rf "$hash"; fi
  done
}
[ "${1:-}" = --list-earlier ] && { earlier_builds; exit; }
echo "$(date '+%F %T') diskguard ${DRY:+(dry run) }started (pid $$): cleans build outputs below ${THRESHOLD_GB} GB free, $(state) now"
beat=$SECONDS
pruned=-600
while sleep 60; do
  [ $((SECONDS - pruned)) -ge 600 ] && { prune_earlier; pruned=$SECONDS; }
  [ $((SECONDS - beat)) -ge 3600 ] && { echo "$(date '+%F %T') diskguard alive: $(state), nothing removed"; beat=$SECONDS; }
  tight || continue
  before=$(state)
  idle=()
  while IFS= read -r t; do [ -n "$t" ] && idle+=("$t"); done < <(idle_targets)
  [ "${#idle[@]}" -eq 0 ] && continue
  for age in 120 45 15 5; do
    for t in "${idle[@]}"; do
    clear_builds "$t" "$age"
    clear_found "$t"/debug/incremental -mindepth 1 -maxdepth 1 -mmin +"$age"
    # The old layout, for build directories made before 1.100.
    clear_found "$t"/debug/deps -maxdepth 1 -type f -perm -u+x ! -name '*.so' ! -name '*.rlib' -size +20M -mmin +"$age"
    done
    echo "$(date '+%F %T') ${before}: ${DRY:+would have }removed build outputs untouched for ${age} min, now $(state)"
    tight || break
  done
done
