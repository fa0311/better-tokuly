#!/usr/bin/env bash
# No two migrations have the same number.
#
#   tools/ci/migration-numbers.sh [<commit>…]
#
# The number is a migration's identity: a database that applied one of two files that share it
# refuses the other. Each of two pull requests can be fine alone and collide on main, so
# tools/agent/merge-pr.sh gives main and the pull request's head and asks about both together.
# Without a commit: the files of this checkout.
set -euo pipefail
cd "$(dirname "$0")/../.."

files() {
  if [ $# -eq 0 ]; then
    (cd backend/migrations && printf '%s\n' *.sql)
    return
  fi
  local commit
  for commit in "$@"; do git ls-tree --name-only "$commit:backend/migrations" | grep '\.sql$'; done
}

names="$(files "$@" | sort -u)"
twice="$(cut -d_ -f1 <<<"$names" | sort | uniq -d)"
[ -n "$twice" ] || { echo "migration-numbers: $(wc -l <<<"$names") migrations, each with its own number"; exit 0; }
while read -r number; do
  echo "backend/migrations: number $number is taken twice: $(grep "^${number}_" <<<"$names" | xargs)" >&2
done <<<"$twice"
echo "Give the one that is not on main yet the next free number." >&2
exit 1
