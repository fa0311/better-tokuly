#!/usr/bin/env bash
# Backs up the Compose stack of this checkout into one dated directory
# (docs/operate/backup.md): the database, the stored files, the event streams, Valkey,
# ClickHouse, `.env` and `config/`. The search index is not kept: restore.sh
# rebuilds it from the database.
#
#   tools/backup.sh [--dir <dir>] [--keep <n>] [--no-analytics]
#
#   --dir <dir>      where the dated directories go (default: backups/)
#   --keep <n>       afterwards, delete all but the newest <n> backups in <dir>
#   --no-analytics   leave out ClickHouse (analytics only; it starts empty after a restore)
#
# The backend and everything it writes to stop while the data is copied, so the
# copies agree with each other; what was running is started again at the end,
# also when the backup fails. The directory holds every secret of the
# deployment: keep it where only the operator can read it.
set -euo pipefail
cd "$(dirname "$0")/.."

root=backups keep="" analytics=yes
while [ $# -gt 0 ]; do
  case "$1" in
    --dir) root="${2:?--dir needs a directory}"; shift 2 ;;
    --keep) keep="${2:?--keep needs a number}"; shift 2 ;;
    --no-analytics) analytics=no; shift ;;
    *) echo "usage: tools/backup.sh [--dir <dir>] [--keep <n>] [--no-analytics]" >&2; exit 2 ;;
  esac
done
if [ -n "$keep" ] && ! [[ "$keep" =~ ^[1-9][0-9]*$ ]]; then echo "--keep needs a number above 0" >&2; exit 2; fi
[ -e .env ] || { echo "no .env here: is this the directory the stack runs from?" >&2; exit 1; }

# The volumes copied as they are, with the services stopped. Postgres is dumped
# instead, which a newer PostgreSQL can read too.
volumes=(storage-data nats-data valkey-data edge-data)
[ "$analytics" = yes ] && volumes+=(clickhouse-data)

project="${COMPOSE_PROJECT_NAME:-$(docker compose config | sed -n 's/^name: //p')}"
media_dir="$(sed -n 's/^TOKULY_MEDIA_DIR=//p' .env | tail -n 1)"
umask 077
dir="$root/$(date +%Y-%m-%dT%H%M%S)"
mkdir -p "$dir"
echo "Backing up to $dir"

# Everything that runs is stopped except the database; the trap starts it again.
running="$(docker compose ps --services --status running)"
restart() { [ -z "$running" ] || docker compose start $running >/dev/null; }

# How this run ended, where the monitoring profile's node-exporter reads it (the alerts
# BackupFailed and BackupTooOld, docs/operate/monitoring.md). Written through a container:
# Docker may have created the directory as root.
metrics_dir="$(sed -n 's/^TOKULY_METRICS_DIR=//p' .env | tail -n 1)"
metrics_dir="$(cd "$(dirname "${metrics_dir:-./metrics}")" && pwd)/$(basename "${metrics_dir:-./metrics}")"
started=$(date +%s)
record() { # <1 succeeded | 0 failed>
  local image last_success=""
  image="$(docker inspect --format '{{.Config.Image}}' "$(docker compose ps -q postgres)" 2>/dev/null)" || return 0
  [ "$1" = 1 ] && last_success="tokuly_backup_last_success_timestamp_seconds $(date +%s)"
  docker run --rm -i -v "$metrics_dir:/textfile" "$image" sh -c '
    kept="$(grep "^tokuly_backup_last_success_timestamp_seconds " /textfile/backup.prom 2>/dev/null || true)"
    { cat; [ -n "$0" ] && echo "$0" || { [ -z "$kept" ] || echo "$kept"; }; } >/textfile/backup.prom.tmp &&
      chmod 644 /textfile/backup.prom.tmp && mv /textfile/backup.prom.tmp /textfile/backup.prom' "$last_success" <<METRICS || true
# HELP tokuly_backup_last_run_success Whether the last run of tools/backup.sh succeeded (1) or failed (0).
# TYPE tokuly_backup_last_run_success gauge
tokuly_backup_last_run_success $1
# HELP tokuly_backup_last_run_timestamp_seconds When the last run of tools/backup.sh ended.
# TYPE tokuly_backup_last_run_timestamp_seconds gauge
tokuly_backup_last_run_timestamp_seconds $(date +%s)
# HELP tokuly_backup_last_run_duration_seconds How long the last run of tools/backup.sh took.
# TYPE tokuly_backup_last_run_duration_seconds gauge
tokuly_backup_last_run_duration_seconds $(($(date +%s) - started))
# HELP tokuly_backup_last_run_size_bytes Size of what the last successful run of tools/backup.sh wrote.
# TYPE tokuly_backup_last_run_size_bytes gauge
tokuly_backup_last_run_size_bytes ${2:-0}
# HELP tokuly_backup_last_success_timestamp_seconds When tools/backup.sh last succeeded.
# TYPE tokuly_backup_last_success_timestamp_seconds gauge
METRICS
}
trap 'status=$?; restart; [ "$status" -eq 0 ] || record 0' EXIT
docker compose up -d --wait postgres >/dev/null
stopping="$(grep -vx postgres <<<"$running" || true)"
[ -z "$stopping" ] || docker compose stop $stopping

docker compose exec -T postgres pg_dump -U tokuly -d tokuly --format=custom >"$dir/postgres.dump"
echo "  postgres.dump ($(du -h "$dir/postgres.dump" | cut -f1))"

# A container of the database image (it has tar) reads each volume.
image="$(docker inspect --format '{{.Config.Image}}' "$(docker compose ps -q postgres)")"
for volume in "${volumes[@]}"; do
  source="${project}_$volume"
  if [ "$volume" = storage-data ] && [ -n "$media_dir" ]; then
    # The media store is a directory of the host (TOKULY_MEDIA_DIR, tools/data-dir.sh).
    docker run --rm -v "$media_dir:/volume:ro" "$image" test -e /volume/.tokuly-data || { echo "TOKULY_MEDIA_DIR=$media_dir has no .tokuly-data marker: is its disk mounted?" >&2; exit 1; }
    source="$media_dir"
  elif ! docker volume inspect "$source" >/dev/null 2>&1; then
    echo "  $volume: none yet, skipped"; continue
  fi
  docker run --rm -v "$source:/volume:ro" "$image" tar -C /volume -cf - . >"$dir/$volume.tar"
  echo "  $volume.tar ($(du -h "$dir/$volume.tar" | cut -f1))"
done

cp .env "$dir/env"
[ -d config ] && cp -R config "$dir/config"
# Which images wrote this, to restore with the same version.
docker compose images >"$dir/images.txt"
echo "  env, config/, images.txt"

restart; trap - EXIT
record 1 "$(du -sb "$dir" | cut -f1)"
echo "Done. $dir holds every secret of this deployment (.env): keep it private, and encrypt it before it leaves this machine."

if [ -n "$keep" ]; then
  # The dated names sort by time; everything but the newest $keep goes.
  ls -1d "$root"/????-??-??T?????? 2>/dev/null | head -n -"$keep" | while read -r old; do
    rm -rf "$old"; echo "Removed $old"
  done
fi
