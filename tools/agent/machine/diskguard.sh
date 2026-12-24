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
# A machine keeps its own values in $TOKULY_DEV_HOME/diskguard.env (lines of NAME=value).
[ -r "${TOKULY_DEV_HOME:-$HOME/tokuly-dev}/diskguard.env" ] && . "${TOKULY_DEV_HOME:-$HOME/tokuly-dev}/diskguard.env"
THRESHOLD_GB=${DISKGUARD_THRESHOLD_GB:-25}
TARGETS_MAX_GB=${DISKGUARD_TARGETS_MAX_GB:-0}
HOST_PATH=${DISKGUARD_HOST_PATH:-}
TARGETS="${TOKULY_DEV_HOME:-$HOME/tokuly-dev}/target"
avail_gb() { df --output=avail -BG "$1" 2>/dev/null | tail -1 | tr -dc 0-9; }
free_gb() {
  local here host
  here=$(avail_gb /home)
  [ -n "$HOST_PATH" ] && host=$(avail_gb "$HOST_PATH")
  if [ -n "${host:-}" ] && [ "$host" -lt "$here" ]; then echo "$host"; else echo "$here"; fi
}
targets_gb() { du -s -BG "$TARGETS" 2>/dev/null | cut -f1 | tr -dc 0-9; }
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
  busy=$(pgrep -a -f -- "$TARGETS/" | grep -oE "$TARGETS/[^/ ]+" | sort -u)
  for d in "$TARGETS"/*/; do
    d=${d%/}
    grep -qxF "$d" <<<"$busy" || echo "$d"
  done
}
# Earlier builds of the same output, of this workspace's crates only (a dependency has several
# builds side by side that are all in use): in debug/build/<crate>/ each <hash> directory holds one
# output, named <name>-<hash>[.ext] in its out/; of each name the two newest stay.
earlier_builds() {
  local crate hash name
  for crate in "$TARGETS"/*/debug/build/tokuly-*/; do
    for hash in "$crate"*/; do
      hash=${hash%/}
      name=$(find "$hash/out" -maxdepth 1 -type f -printf '%s %f\n' 2>/dev/null | sort -rn | head -1 | cut -d' ' -f2- | sed -E 's/-[0-9a-f]{16}//')
      [ -n "$name" ] && printf '%s\t%s\t%s\n' "$(stat -c %Y "$hash")" "$name" "$hash"
    done | sort -rn | awk -F'\t' -v old="$(($(date +%s) - 1800))" '++seen[$2] > 2 && $1 < old { print $3 }'
  done
}
prune_earlier() {
  local before n
  before=$(targets_gb)
  n=$(earlier_builds | tee >(xargs -r -d '\n' rm -rf) | wc -l)
  wait
  [ "$n" -gt 0 ] && echo "$(date '+%F %T') removed $n earlier builds: build directories ${before} GB, now $(targets_gb) GB"
}
[ "${1:-}" = --list-earlier ] && { earlier_builds; exit; }
echo "$(date '+%F %T') diskguard started (pid $$): cleans build outputs below ${THRESHOLD_GB} GB free, $(state) now"
beat=$SECONDS
pruned=-600
while sleep 60; do
  [ $((SECONDS - pruned)) -ge 600 ] && { prune_earlier; pruned=$SECONDS; }
  [ $((SECONDS - beat)) -ge 3600 ] && { echo "$(date '+%F %T') diskguard alive: $(state), nothing removed"; beat=$SECONDS; }
  tight || continue
  before=$(state)
  mapfile -t idle < <(idle_targets)
  [ "${#idle[@]}" -eq 0 ] && continue
  for age in 120 45 15 5; do
    for t in "${idle[@]}"; do
    find "$t"/debug/build -mindepth 2 -maxdepth 2 -type d -mmin +"$age" -exec rm -rf {} + 2>/dev/null
    find "$t"/debug/incremental -mindepth 1 -maxdepth 1 -mmin +"$age" -exec rm -rf {} + 2>/dev/null
    # The old layout, for build directories made before 1.100.
    find "$t"/debug/deps -maxdepth 1 -type f -perm -u+x ! -name '*.so' ! -name '*.rlib' -size +20M -mmin +"$age" -delete 2>/dev/null
    done
    echo "$(date '+%F %T') ${before}: removed build outputs untouched for ${age} min, now $(state)"
    tight || break
  done
done
