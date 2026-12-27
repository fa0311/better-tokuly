#!/usr/bin/env bash
# Prints the standing part of a delegate's brief: the rules every agent keeps, word for word, from the
# files that own them. The lead puts the whole output at the top of every brief (docs/agents/delegate-brief.md);
# a link or a summary is not enough: an agent keeps the rules it has read in its own brief, and forgets the rest.
#   brief.sh <linux|mac>                          the rules alone (for a thread that already has its task)
#   brief.sh <linux|mac> build <issues> <task>    a whole brief for building; <issues> like "#12 #34"
#   brief.sh <linux|mac> read <pr> <task>         a whole brief for reading pull request <pr>
# linux: the development box and the WSL2 machine; mac: a Mac.
#
# <task> is a file with exactly these sections; nothing else is accepted, so a brief cannot carry a list of
# things to hunt for or a limit nobody asked for (docs/agents/process.md, "A requirement is questioned before
# it is built"):
#   ## Decides       1 to 3 lines: what this change decides
#   ## Must hold     1 to 5 bullets, each `- "<words quoted from the source>" (<source>)`; a source is an issue
#                    (#123), docs/product.md, another file of docs/, or an owner decision (owner, #123 comment)
#   ## Not yours     at least one line: what the agent leaves alone
#   ## Facts         optional: files to read, what the lead found, libraries and standards, decisions made,
#                    whether a reader may fix and merge. Facts only; what must hold stands above.
set -euo pipefail
usage() { echo "usage: brief.sh <linux|mac> [build <issues> <task-file> | read <pr> <task-file>]" >&2; exit 2; }
env=${1:-}
case "$env" in linux | mac) ;; *) usage ;; esac
kind=${2:-}
subject=${3:-}
task=${4:-}
case "$kind" in
  "") ;;
  build | read) [ -n "$subject" ] && [ -f "$task" ] || usage ;;
  *) usage ;;
esac
top=$(git -C "$(dirname "$0")" rev-parse --show-toplevel)
if [ -n "$kind" ]; then
  awk '
    function fail(why) { print "brief.sh: " why > "/dev/stderr"; bad = 1 }
    /^## / {
      name = substr($0, 4)
      if (name != "Decides" && name != "Must hold" && name != "Not yours" && name != "Facts")
        fail("section \"" name "\" is not one of Decides, Must hold, Not yours, Facts")
      if (seen[name]++) fail("section \"" name "\" stands twice")
      next
    }
    name == "" && NF { fail("text before the first section: " $0) }
    !NF { next }
    name == "Decides" { decides++ }
    name == "Not yours" { notyours++ }
    name == "Must hold" {
      if ($0 ~ /^- /) {
        hold++
        if ($0 !~ /^- ".+" \((#[0-9]+|docs\/[^ )]+|owner, #[0-9]+ comment)[^)]*\)$/)
          fail("a line of Must hold is `- \"<quoted words>\" (<#issue | docs/... | owner, #issue comment>)`: " $0)
      } else if ($0 !~ /^  /) fail("Must hold takes only bullets: " $0)
    }
    END {
      if (decides < 1 || decides > 3) fail("Decides has " decides + 0 " lines; 1 to 3")
      if (hold < 1 || hold > 5) fail("Must hold has " hold + 0 " bullets; 1 to 5")
      if (notyours < 1) fail("Not yours is empty")
      exit bad
    }' "$task"
fi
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
if [ "$kind" = read ]; then
  part "docs/agents/review.md (whole)"; cat "$top/docs/agents/review.md"
fi
part "end of the rules; the task follows"
[ -n "$kind" ] || exit 0
if [ "$kind" = read ]; then
  cat <<TASK
You read pull request #$subject of this repository, once, as docs/agents/review.md above says ("How a read
goes"), and you end with its report form and nothing else. What follows is all of your task: there is no list of
things to look at hardest. What you would add beyond "Must hold" is a note in your report, not a change.

TASK
else
  cat <<TASK
You build $subject of this repository, as docs/agents/delegate-brief.md above says, and you end with its report
form and nothing else. What follows is all of your task. "Must hold" is what the change has to do; you add no
refusal, limit, error or confirmation step that it does not name: where you think one is needed, it is a line
under LIMITS WANTED in your report, not code.

TASK
fi
cat "$task"
