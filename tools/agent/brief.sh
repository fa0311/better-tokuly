#!/usr/bin/env bash
# Prints the standing part of a delegate's brief: the rules every agent keeps, word for word, from the
# files that own them. The lead puts the whole output at the top of every brief (docs/agents/delegate-brief.md);
# a link or a summary is not enough: an agent keeps the rules it has read in its own brief, and forgets the rest.
#   brief.sh <linux|mac>     linux: the development box and the WSL2 machine; mac: a Mac
set -euo pipefail
env=${1:-}
case "$env" in linux | mac) ;; *) echo "usage: brief.sh <linux|mac>" >&2; exit 2 ;; esac
top=$(git -C "$(dirname "$0")" rev-parse --show-toplevel)
# A section of a file: from its heading to the next heading of the same or a higher level (a `#` line
# inside a code block is not a heading).
section() {
  awk -v want="$2" '
    /^ *```/ { fenced = !fenced }
    !fenced && /^#+ / { level = match($0, /[^#]/) - 1
             if (on && level <= depth) exit
             if ($0 == want) { on = 1; depth = level } }
    on' "$top/$1"
}
part() { printf '\n===== %s =====\n\n' "$1"; }
cat <<'TOP'
These are the rules of this repository, copied whole from the files that own them. They bind you in every
step of this task. Read all of them before anything else. Where this brief's task text and a rule differ, the
rule holds: say so in your report instead of following the task text. Your pull request says, in the sections
its template has, how each rule that applies was kept; `tools/agent/merge-pr.sh` refuses one that leaves them empty.
TOP
part "docs/agents/rules.md (whole)"; cat "$top/docs/agents/rules.md"
part "docs/agents/delegate-brief.md (whole)"; cat "$top/docs/agents/delegate-brief.md"
part "docs/agents/environments/linux.md, \"Every agent on this box\""
section docs/agents/environments/linux.md "## Every agent on this box"
if [ "$env" = mac ]; then
  part "docs/agents/environments/mac.md, \"As a development machine\""
  section docs/agents/environments/mac.md "## As a development machine"
fi
part "end of the rules; the task follows"
