#!/usr/bin/env bash
# What Tokuly's development takes on this machine's disk, by kind, the largest first: GB, the kind, and what makes
# room there. For a person or an agent to read; it removes nothing. A minute on a full disk.
#   tools/agent/machine/disk-use.sh
set -u
here=$(cd "$(dirname "$(readlink -f "${BASH_SOURCE[0]}")")" && pwd)
# shellcheck source=tools/agent/machine/machine.sh
. "$here/machine.sh"
home=${TOKULY_DEV_HOME:-$HOME/tokuly-dev}
own_tmp=${TMPDIR:-}; case "$own_tmp" in /tmp | /tmp/*) own_tmp= ;; esac
kind() { # kind, what makes room, places…
  local name=$1 how=$2 place sum=0 gb; shift 2
  for place in "$@"; do
    [ -e "$place" ] || continue
    gb=$(dir_gb "$place"); sum=$((sum + ${gb:-0}))
  done
  printf '%s\t%s\t%s\n' "$sum" "$name" "$how"
}
{
  kind "build directories" "scratch.sh drop in a checkout that is done" "$home/target"
  kind "sccache" "its own limit" "${SCCACHE_DIR:-$HOME/.cache/sccache}" "$HOME/Library/Caches/Mozilla.sccache"
  kind "Gradle" "its caches of versions no longer used" "$HOME/.gradle"
  kind "emulators and the Android SDK" "those nobody starts any more, with their snapshots" "$home/android"
  kind "work trees" "git worktree remove for merged branches" "$home/wt" "$HOME"/.t3/worktrees/better-tokuly*
  kind "services' data" "api-here-stop --drop for servers nobody uses" "$home/data"
  kind "pnpm's store" "pnpm store prune" "$HOME/.local/share/pnpm" "$HOME/Library/pnpm"
  kind "temporary files" "those of agents that are gone" /tmp "$own_tmp"
  kind "logs" "files older than a day" "$home/logs"
} | sort -rn
