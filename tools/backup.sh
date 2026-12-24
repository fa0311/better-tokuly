#!/usr/bin/env bash
# Backs up the Compose stack of this checkout now, while it runs (docs/operate/backup.md):
# one more encrypted, deduplicated snapshot in the repository the `backup` profile also
# writes to every night. What goes in is decided by infra/postgres/tokuly-backup, which
# runs in the `backup` service's container.
#
#   tools/backup.sh                       a backup now (before an update)
#   tools/backup.sh snapshots             the restore points
#   tools/backup.sh restic <arguments…>   restic on the repository: `restic stats`, `restic check --read-data`
#   tools/backup.sh pitr info             which times the database can be restored to (TOKULY_PITR=on)
#   tools/backup.sh pitr drill            tries that on a database of its own, made and removed there
#
# The repository is encrypted with TOKULY_BACKUP_PASSWORD of `.env`, and `.env` is inside
# the backup: without a copy of that password kept elsewhere, the backup cannot be read.
set -euo pipefail
cd "$(dirname "$0")/.."

[ -e .env ] || { echo "no .env here: is this the directory the stack runs from?" >&2; exit 1; }
grep -Eq '^TOKULY_BACKUP_PASSWORD=.+' .env || { echo "no TOKULY_BACKUP_PASSWORD in .env: run tools/init-env.sh, which adds one" >&2; exit 1; }
case "${1:-run}" in
  run | snapshots | restic | pitr) ;;
  *) echo "usage: tools/backup.sh [snapshots | restic <arguments…> | pitr <arguments…>]" >&2; exit 2 ;;
esac
# The database and ClickHouse are started when they are not running; nothing is stopped.
exec docker compose run --rm -T backup "${@:-run}"
