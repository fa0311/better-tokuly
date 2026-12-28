#!/usr/bin/env bash
# Lists what a change newly stops anybody from doing, read from its diff: one line each on stdout.
# tools/agent/merge-pr.sh asks the pull request's description to name every one of them, with what asked for it
# (docs/agents/process.md, "A requirement is questioned before it is built"): a refusal nobody asked for is found
# here and not by the person it stops.
#   added-refusals.sh <base> <head>     two commits; the change is what <head> has since it left <base>
#
#   reason NAME           a name of the form of an error reason that no line of the backend's source had before
#   session only RPC      an RPC of the access table that a token could call before, or a new one no token can
#   check FILE            a CHECK constraint in a new migration
#   refuses FILE          a source file with an `ensure!`, `bail!` or `require_session` line it did not have, word
#                         for word: a new refusal, or an old one that asks more (or was only rewritten: say so)
# Tests are not read. A reason is found by its form (`"UPPER_CASE"` in backend/crates/*/src), so a constant of
# that form which is no reason is listed too: say so in the description.
set -euo pipefail
base=${1:?usage: added-refusals.sh <base> <head>}
head=${2:?usage: added-refusals.sh <base> <head>}
cd "$(git rev-parse --show-toplevel)"
from=$(git merge-base "$base" "$head")
src=(':(glob)backend/crates/*/src/**/*.rs' ':(exclude,glob)backend/crates/**/tests/**' ':(exclude,glob)backend/crates/server/src/*_test*.rs')
added() { git diff "$from" "$head" --unified=0 -- "$@" | grep '^+[^+]' || true; }
removed() { git diff "$from" "$head" --unified=0 -- "$@" | grep '^-[^-]' || true; }

# Reasons: a quoted name of that form in an added line, and nowhere in the source of <base>.
added "${src[@]}" | { grep -oE '"[A-Z][A-Z0-9]*(_[A-Z0-9]+)+"' || true; } | tr -d '"' | sort -u \
  | while read -r reason; do
      git grep -q -F "\"$reason\"" "$from" -- ':(glob)backend/crates/*/src/**' || echo "reason $reason"
    done

# The access table: rows that are session only now.
table=backend/crates/core/src/api_access.rs
row='^.\s*\("([A-Za-z]+)", (Session|Own)\b.*'
added "$table" | sed -nE "s/$row/\1/p" | sort -u | while read -r rpc; do
  removed "$table" | grep -qE "\(\"$rpc\", (Session|Own)\b" || echo "session only $rpc"
done

# A refusing line that the file did not have, word for word: a new one, or an old one that asks more.
refusing() { { grep -E '\b(ensure|bail)!\(|require_session\(' || true; } | cut -c2- | tr -d '[:space:]' | sort -u; }
git diff "$from" "$head" --name-only -- "${src[@]}" | while read -r file; do
  new=$(comm -23 <(added "$file" | refusing) <(removed "$file" | refusing))
  if [ -n "$new" ]; then echo "refuses $file"; fi
done

# New migrations: CHECK constraints.
git diff "$from" "$head" --diff-filter=A --name-only -- backend/migrations | while read -r file; do
  if git show "$head:$file" | grep -qE '\bCHECK \('; then echo "check $file"; fi
done
exit 0
