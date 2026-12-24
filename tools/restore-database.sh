#!/usr/bin/env bash
# Puts the database of the Compose stack of this checkout back to any minute since its first
# base backup (docs/operate/backup.md, "The database at any minute"). Needs TOKULY_PITR=on
# from before that minute. The stored files, queues, sessions and analytics stay as they are.
#
#   tools/restore-database.sh "2026-12-24 21:15 +09:00"             says what would be restored
#   tools/restore-database.sh "2026-12-24 21:15 +09:00" --replace   restores it; nobody is served meanwhile
#   tools/restore-database.sh latest --replace                      the last moment that was archived
#
#   --timeline <n>    along an earlier history: each restore begins a new one, and what it left
#                     behind is still on the one before (the script says its number)
#   --cluster <name>  of another database of the repository (tools/backup.sh pitr info), on a new
#                     machine for example
set -euo pipefail
cd "$(dirname "$0")/.."

usage() { echo "usage: tools/restore-database.sh <time | latest> [--replace] [--timeline <n>] [--cluster <name>]" >&2; exit 2; }
[ $# -ge 1 ] || usage
when="$1" replace=no cluster="" options=()
shift
while [ $# -gt 0 ]; do
  case "$1" in
    --replace) replace=yes; shift ;;
    --timeline) [ $# -ge 2 ] || usage; options+=("$1" "$2"); shift 2 ;;
    --cluster) [ $# -ge 2 ] || usage; options+=("$1" "$2"); cluster="$2"; shift 2 ;;
    *) usage ;;
  esac
done
grep -q '^TOKULY_PITR=on' .env 2>/dev/null || { echo "TOKULY_PITR is not on in .env: there is no log to restore from" >&2; exit 1; }

pitr() { docker compose run --rm -T --no-deps --entrypoint tokuly-pgbackrest restore "$@"; }
running() { [ -n "$(docker compose ps -q --status running postgres)" ]; }

pitr check "$when" "${options[@]}"
[ "$replace" = yes ] || { echo "Add --replace to do it: what was written since then leaves the database."; exit 0; }

others=()
while read -r service; do [ "$service" = postgres ] || others+=("$service"); done < <(docker compose ps --services --status running)
[ ${#others[@]} -eq 0 ] || docker compose stop "${others[@]}"
if running; then
  # What is written now is kept in the repository, so that this restore can be undone.
  docker compose exec -T postgres tokuly-pgbackrest flush
  before="$(docker compose exec -T postgres psql -XAtU tokuly -d tokuly -c 'SELECT timeline_id FROM pg_control_checkpoint()')"
  docker compose stop postgres
else
  before=""
  echo "The database was not running: what it wrote in its last minute may not be in the repository."
fi

pitr restore --stopped "$when" "${options[@]}"
docker compose up -d --no-deps postgres
docker compose exec -T postgres sh -c 'until pg_isready -q; do sleep 1; done; exec tokuly-pgbackrest settle' ||
  { echo "the database does not come back; docker compose logs postgres says why" >&2; exit 1; }
docker compose run --rm -T --no-deps restore reindex
docker compose up -d
echo "Done. The stack is starting; search results come back while the worker rebuilds the index."
[ -z "$before" ] || [ -n "$cluster" ] || echo "To undo it: tools/restore-database.sh latest --timeline $before --replace"
