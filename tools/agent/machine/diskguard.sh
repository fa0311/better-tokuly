#!/usr/bin/env bash
# Keeps the disk from filling up while many agents build: removes build outputs nobody uses
# from the build directories (cargo makes them again when they are needed, mostly from the shared
# cache). process-compose runs it (servers.sh), its log is logs/diskguard.log.
# A build directory keeps each crate's outputs in debug/build/<crate>/<hash>/.
#
# Never anything of a build directory in use (`in_use`): cargo builds there (it holds the locks of the
# directory for as long), a program of it runs (a test, but not a server: that is debug/tokuly, which
# is never removed) or a cargo that was told to use it. What is removed goes while this script holds
# cargo's locks, so a build that starts in that moment waits for it instead of losing its files.
#
# Every minute, in the directories not in use for five minutes: the earlier builds of each output (every
# rebuild of a crate leaves the one before beside the new one, about 1 GB per edit for a crate with
# five test programs, and cargo never removes them; the two newest of each stay, and nothing touched in
# the last 30 minutes goes), and rustc's incremental state that was not used for two hours (rustc-gate).
#
# Every hour, in the folder for temporary files: what jest and Metro keep there of files nobody asked for since two
# days (they never remove any: 4 GB in a week), what tests of Tokuly left behind a day ago, and the scratch folders of
# Claude Code's sessions in a checkout of Tokuly that is gone, once nothing in them changed for a day. No other
# project's: those folders carry the checkout's path in their name.
#
# Below the threshold of free space, or when the build directories together are over their limit, also
# whole build directories, until there is room again, the one not used for longest first:
#   1. those of a checkout that is gone, and a `backend/target` inside a checkout (built without
#      `scratch.sh env`);
#   2. the incremental state of the others;
#   3. and then their builds.
# Only what was not used for 30 minutes.
# When that is not enough, everything left is in use: it says so in its log and in
# run/diskguard.over, which the watchdog prints, and removes nothing.
#
# On a machine whose disk is a virtual one that grows on a host's drive (WSL2), `df /home` shows
# the virtual disk's limit, not what the host has left, and deleting a file does not give its
# space back to the host: only space already used inside is used again. Two settings for that:
#   DISKGUARD_HOST_PATH    where the host's drive is mounted (WSL2: /mnt/<letter>): the free
#                          space is then the smaller of the two;
#   DISKGUARD_TARGETS_MAX_GB  the build directories together stay under this, so the virtual
#                          disk stops growing however much room `df /home` shows.
#
# With --dry-run it removes nothing and says what it would remove; --once does one round and ends;
# --list-earlier prints the earlier builds of all build directories.
# A machine keeps its own values in $TOKULY_DEV_HOME/diskguard.env (lines of NAME=value).
HERE=$(dirname "$(readlink -f "$0")")
# shellcheck source=tools/agent/machine/machine.sh
. "$HERE/machine.sh"
# A pull that changes one of them counts at once.
watch_own_files "$HERE/diskguard.sh" "$HERE/machine.sh"
DRY='' ONCE=''
for option; do case "$option" in --dry-run) DRY=1 ;; --once) ONCE=1 ;; esac; done
# shellcheck disable=SC1091
[ -r "${TOKULY_DEV_HOME:-$HOME/tokuly-dev}/diskguard.env" ] && . "${TOKULY_DEV_HOME:-$HOME/tokuly-dev}/diskguard.env"
THRESHOLD_GB=${DISKGUARD_THRESHOLD_GB:-25}
TARGETS_MAX_GB=${DISKGUARD_TARGETS_MAX_GB:-0}
HOST_PATH=${DISKGUARD_HOST_PATH:-}
D=${TOKULY_DEV_HOME:-$HOME/tokuly-dev}
TARGETS=$D/target
CHECKOUTS=$D/wt
# Where T3 Code puts the checkouts of its threads.
THREADS=$HOME/.t3/worktrees/better-tokuly
# When each build directory was last seen in use, as the time of a file.
SEEN=$D/run/diskguard-seen
OVER=$D/run/diskguard.over
mkdir -p "$SEEN"
free_gb() {
  local here host
  here=$(disk_free_gb "$(data_volume)")
  [ -n "$HOST_PATH" ] && host=$(disk_free_gb "$HOST_PATH")
  if [ -n "${host:-}" ] && [ "$host" -lt "$here" ]; then echo "$host"; else echo "$here"; fi
}
# Every build directory: a checkout's own, and those cargo made inside a checkout.
build_dirs() {
  local dir
  for dir in "$TARGETS"/*/ "$CHECKOUTS"/*/backend/target/ "$THREADS"/*/backend/target/; do
    dir=${dir%/}
    [ -d "$dir" ] && [ ! -L "$dir" ] && echo "$dir"
  done
}
targets_gb() { build_dirs | tr '\n' '\0' | xargs -0 du -sk 2>/dev/null | awk '{k += $1} END {printf "%d", k / 1048576}'; }
# Too little room, or the build directories over their limit.
tight() {
  [ "$(free_gb)" -lt "$THRESHOLD_GB" ] && return 0
  [ "$TARGETS_MAX_GB" -gt 0 ] && [ "$(targets_gb)" -gt "$TARGETS_MAX_GB" ]
}
state() {
  if [ "$TARGETS_MAX_GB" -gt 0 ]; then echo "$(free_gb) GB free, build directories $(targets_gb) of ${TARGETS_MAX_GB} GB"
  else echo "$(free_gb) GB free"; fi
}
# The command lines that name something in a build directory: "pid command line".
programs() { proc_matching "$(sed 's/[][\\.*^$+?(){}|]/\\&/g' <<<"$1/")"; }
# Whether a program of the build directory runs, or a cargo that builds into it (between two test
# programs only cargo itself is there, with the directory in its environment).
has_process() { # build directory
  local pid args
  while read -r pid args; do
    case "$args" in "$1/debug/tokuly" | "$1/debug/tokuly "*) ;; *) return 0 ;; esac # but not a server
  done < <(programs "$1")
  for pid in $(pgrep -x cargo); do
    [ "$(proc_env "$pid" CARGO_TARGET_DIR)" = "$1" ] && return 0
  done
  return 1
}
# Runs a function on a build directory that is not in use, holding cargo's locks; else 1.
unused_do() { # build directory, function
  (
    fd=20
    for lock in "$1"/*/.cargo-lock "$1"/*/.cargo-build-lock "$1"/*/.cargo-artifact-lock "$1"/*/*/.cargo-lock "$1"/*/*/.cargo-build-lock "$1"/*/*/.cargo-artifact-lock; do
      [ -e "$lock" ] || continue
      eval "exec $fd>>\"\$lock\"" && flock -n "$fd" || exit 1
      fd=$((fd + 1))
    done
    has_process "$1" && exit 1
    "$2" "$1"
    exit 0
  )
}
seen_file() { echo "$SEEN/$(tr / _ <<<"${1#"$D"/}")"; }
# Writes down which directories are in use now, or were built into since the last look. One not seen
# before counts from now. The file holds the directory's path; that of a directory that is gone goes.
look() {
  local dir file
  while IFS= read -r dir; do
    file=$(seen_file "$dir")
    if [ ! -e "$file" ] || ! unused_do "$dir" : \
      || [ -n "$(find "$dir"/*/build -mindepth 3 -maxdepth 3 -name out -newer "$file" 2>/dev/null | head -1)" ]; then
      echo "$dir" >"$file"
    fi
  done < <(build_dirs)
  for file in "$SEEN"/*; do [ ! -e "$file" ] || [ -d "$(cat "$file")" ] || rm -f "$file"; done
}
idle_minutes() { echo $((($(date +%s) - $(mtime "$(seen_file "$1")")) / 60)); }
# "minutes directory" of those not in use for <minutes>, the longest first; `lost` those that belong to
# nobody, `kept` the others.
idle() { # minutes, lost|kept
  local dir age whose
  while IFS= read -r dir; do
    age=$(idle_minutes "$dir")
    [ "$age" -ge "$1" ] || continue
    whose=kept; lost "$dir" && whose=lost
    [ "$whose" = "$2" ] && echo "$age $dir"
  done < <(build_dirs) | sort -rn
}
# Whether no checkout owns it. rustc-gate writes the checkout into the directory; a copy that
# build-box.sh made is not one, and has its directory's name.
lost() { # build directory
  local name=${1##*/} owner
  case "$1" in "$CHECKOUTS"/* | "$THREADS"/*) return 0 ;; esac
  case "$name" in main | dev-api) return 1 ;; esac
  owner=$(cat "$1/.checkout" 2>/dev/null)
  if [ -n "$owner" ]; then [ ! -e "$owner/.git" ] && [ ! -e "$CHECKOUTS/$name.from" ]
  else [ -e "$1/CACHEDIR.TAG" ] && [ ! -e "$CHECKOUTS/$name" ]; fi
}
say() { echo "$(date '+%F %T') $*"; }
gone() { # what it is; paths on standard input, one per line
  local paths n
  paths=$(cat); [ -n "$paths" ] || return 0
  n=$(wc -l <<<"$paths" | tr -d ' ')
  local gb; gb=$(tr '\n' '\0' <<<"$paths" | xargs -0 du -sck 2>/dev/null | awk '$2 == "total" {k += $1} END {printf "%.1f", k / 1048576}')
  if [ -n "$DRY" ]; then say "would remove $1: $n, $gb GB"; sed 's/^/  /' <<<"$paths"; return; fi
  tr '\n' '\0' <<<"$paths" | xargs -0 rm -rf
  say "removed $1: $n, $gb GB"
}
# Earlier builds of the same output, of this workspace's crates only (a dependency has several
# builds side by side that are all in use): in debug/build/<crate>/ each <hash> directory holds one
# output, named <name>-<hash>[.ext] in its out/; of each name the two newest stay. A build is as old as its
# out/: cargo builds again in place, which leaves the date of the <hash> directory at the first build.
earlier_builds() { # build directory
  local crate hash name
  for crate in "$1"/debug/build/tokuly-*/; do
    for hash in "$crate"*/; do
      hash=${hash%/}
      name=$(largest_file "$hash/out" | sed -E 's/-[0-9a-f]{16}//')
      [ -n "$name" ] && printf '%s\t%s\t%s\n' "$(mtime "$hash/out")" "$name" "$hash"
    done | sort -rn | awk -F'\t' -v old="$(($(date +%s) - 1800))" '++seen[$2] > 2 && $1 < old { print $3 }'
  done
}
old_state() { find "$1/debug/incremental" -mindepth 1 -maxdepth 1 -mmin +120 2>/dev/null; }
tidy() {
  earlier_builds "$1" | gone "earlier builds of ${1##*/}"
  old_state "$1" | gone "incremental state unused for two hours of ${1##*/}"
}
clear_all() {
  [ -z "$(programs "$1")" ] || return 0 # a server
  echo "$1" | gone "the build directory of ${1#"$D"/}, which no checkout uses"
}
clear_state() { find "$1"/*/incremental -mindepth 1 -maxdepth 1 2>/dev/null | gone "the incremental state of ${1##*/}, not in use"; }
clear_builds() {
  # With the folder of the layout before cargo 1.100. debug/tokuly may run, or be started again.
  find "$1"/*/build "$1"/*/deps -mindepth 1 -maxdepth 1 2>/dev/null | gone "the builds of ${1##*/}, not in use"
}
make_room() {
  local step age dir before left
  before=$(state)
  for step in "30 lost clear_all" "30 kept clear_state" "30 kept clear_builds"; do
    # shellcheck disable=SC2086 # three words
    set -- $step
    while read -r age dir; do
      unused_do "$dir" "$3" || continue
      [ -n "$DRY" ] || tight || { rm -f "$OVER"; say "there is room again: $before, now $(state)"; return; }
    done < <(idle "$1" "$2")
  done
  [ -z "$DRY" ] || return 0
  [ -e "$OVER" ] && [ $(($(date +%s) - $(mtime "$OVER"))) -lt 600 ] && return
  left="$(state), and what is left is in use or was within half an hour (GB): $(sizes)"
  echo "$left" >"$OVER"; say "FAIL no room: $left"
}
# As Claude Code writes a path into a folder's name.
folder_of() { sed 's/[^a-zA-Z0-9]/-/g' <<<"$1"; }
lost_scratch() {
  local checkout dir living=' '
  for checkout in "$THREADS"/*/ "$CHECKOUTS"/*/; do living="$living$(folder_of "${checkout%/}") "; done
  for dir in {/tmp,"${TMPDIR:-/tmp}"}/claude-"$(id -u)"/{"$(folder_of "$THREADS")","$(folder_of "$CHECKOUTS")"}-*/; do
    dir=${dir%/}
    [ -d "$dir" ] && [[ $living != *" ${dir##*/} "* ]] || continue
    [ -n "$(find "$dir" -mmin -1440 2>/dev/null | head -1)" ] || echo "$dir"
  done | sort -u
}
old_temporary() {
  local tmp=${TMPDIR:-/tmp}; tmp=${tmp%/}
  find "$tmp"/jest_* "$tmp"/metro-* -type f -user "$(id -un)" -mmin +2880 -amin +2880 2>/dev/null
  find "$tmp" -mindepth 1 -maxdepth 1 -name 'tokuly-*' -user "$(id -un)" -mmin +1440 2>/dev/null
  lost_scratch
}
sizes() { build_dirs | tr '\n' '\0' | xargs -0 du -sk 2>/dev/null | sort -rn | awk -v home="$D/" '{gb = $1 / 1048576; sub(home, "", $2); if (gb >= 1) printf "%s%s %d", (n++ ? ", " : ""), $2, gb}'; }
round() {
  local age dir
  look
  while read -r age dir; do unused_do "$dir" tidy; done < <(idle 5 kept)
  if tight; then make_room; elif [ -z "$DRY" ]; then rm -f "$OVER"; fi
}
[ "${1:-}" = --list-earlier ] && { while IFS= read -r dir; do earlier_builds "$dir"; done < <(build_dirs); exit; }
[ -n "$ONCE" ] && { round; old_temporary | gone "temporary files nobody used for days"; exit; }
say "diskguard ${DRY:+(dry run) }started (pid $$): makes room below ${THRESHOLD_GB} GB free, $(state) now"
# When the last hourly round was, as the time of a file: a renewal or a restart does not put the next one off.
HOURLY=$D/run/diskguard.hourly${DRY:+-dry-run}
[ -e "$HOURLY" ] || touch "$HOURLY"
while sleep "${DISKGUARD_LOOK:-60}"; do
  renew "$@"
  round
  [ $(($(date +%s) - $(mtime "$HOURLY"))) -ge 3600 ] || continue
  touch "$HOURLY"; say "diskguard alive: $(state)"; old_temporary | gone "temporary files nobody used for days"
done
