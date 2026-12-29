#!/usr/bin/env bash
# Brings back a backup (docs/operate/backup.md) into the Compose stack of this checkout,
# then starts it: the settings, the stored files, the queues and sessions, the database
# and the analytics, as they were at one restore point. The search index is rebuilt from
# the database while the stack runs.
#
#   tools/restore.sh [<restore point>]              into a stack without data (a new machine)
#   tools/restore.sh [<restore point>] --replace    throw away this stack's data first
#
# A restore point is an id of `tools/backup.sh snapshots`; without one, the newest.
#
# On a new machine there is no .env yet to say where the repository is: give the
# environment what .env had, the password (TOKULY_BACKUP_PASSWORD) and the repository when
# it is not ./backups (TOKULY_BACKUP_DIR, or TOKULY_BACKUP_REPOSITORY with its credentials).
#
# Without --replace it stops if this stack already has data, or a .env or
# config/tokuly.toml that differs from the backup's: the backed-up data can only be read
# with the backup's secrets. --replace keeps the old two as `.env.before-restore` and
# `config.before-restore/`.
set -euo pipefail
cd "$(dirname "$0")/.."

usage() { echo "usage: tools/restore.sh [<restore point>] [--replace]" >&2; exit 2; }
point=latest replace=no
for argument in "$@"; do
  case "$argument" in
    --replace) replace=yes ;;
    -*) usage ;;
    *) point="$argument" ;;
  esac
done

# A setting of this run's environment, else of the .env here, else nothing.
setting() {
  local value="${!1:-}"
  [ -n "$value" ] || [ ! -e .env ] || value="$(sed -n "s/^$1=//p" .env | tail -n 1)"
  printf '%s' "$value"
}
password="$(setting TOKULY_BACKUP_PASSWORD)"
[ -n "$password" ] || { echo "no TOKULY_BACKUP_PASSWORD, in the environment or in .env: the backup cannot be read without it" >&2; exit 1; }
repository="$(setting TOKULY_BACKUP_REPOSITORY)"
directory="$(setting TOKULY_BACKUP_DIR)"
directory="$(cd "${directory:-./backups}" 2>/dev/null && pwd)" || directory=""
[ -n "$repository" ] || [ -n "$directory" ] || { echo "no backup repository: ./backups does not exist, and neither TOKULY_BACKUP_DIR nor TOKULY_BACKUP_REPOSITORY names one" >&2; exit 1; }
# The image that carries restic and the script, by the name compose.yaml gives it.
version="$(setting TOKULY_VERSION)"
[ -n "$version" ] || version="$(sed -n 's/^TOKULY_VERSION=//p' .env.example 2>/dev/null | tail -n 1)"
image="$(setting TOKULY_IMAGES)"
image="${image:-ghcr.io/fa0311/better-tokuly}/postgres:${version:-edge}"

# Settings first: they say where everything else goes, and the secrets in .env are the
# ones the data was written with. Read from the repository without Compose, which needs
# a .env to say anything.
settings="$(mktemp -d "$PWD/.restore-settings.XXXXXX")"
trap 'rm -rf "$settings"' EXIT
mount=()
[ -z "$directory" ] || mount=(-v "$directory:/repo")
point="$(docker run --rm "${mount[@]}" -v "$settings:/out" \
  -e RESTIC_REPOSITORY="${repository:-/repo}" -e RESTIC_PASSWORD="$password" \
  -e AWS_ACCESS_KEY_ID="$(setting TOKULY_BACKUP_S3_ACCESS_KEY)" -e AWS_SECRET_ACCESS_KEY="$(setting TOKULY_BACKUP_S3_SECRET_KEY)" \
  --entrypoint tokuly-backup "$image" restore-settings "$point" /out | tail -n 1)"
[ -f "$settings/env" ] || { echo "the backup's settings could not be read" >&2; exit 1; }
echo "Restoring the point $point"

# Every volume with data of the deployment. The search index and the analytics are among
# them so that a replaced stack keeps nothing of the old data.
volumes=(postgres-data storage-data nats-data valkey-data edge-data clickhouse-data search-data)
# Named as the backup's settings name it.
project="${COMPOSE_PROJECT_NAME:-$(docker compose --env-file "$settings/env" config | sed -n 's/^name: //p')}"
existing=()
for volume in "${volumes[@]}"; do
  docker volume inspect "${project}_$volume" >/dev/null 2>&1 && existing+=("$volume")
done
# The media store is a directory of the host when the backup's settings say so
# (TOKULY_MEDIA_DIR, tools/data-dir.sh): the files go back there, and its disk must be mounted.
media_dir="$(sed -n 's/^TOKULY_MEDIA_DIR=//p' "$settings/env" | tail -n 1)"
if [ -n "$media_dir" ]; then
  [ -d "$media_dir" ] || { echo "TOKULY_MEDIA_DIR=$media_dir of the backup is not a directory here: mount its disk or create it first" >&2; exit 1; }
  # Looked at from a container: the directory belongs to the storage's user.
  [ -z "$(docker run --rm -v "$media_dir:/volume:ro" --entrypoint find "$image" /volume -mindepth 1 -maxdepth 1 ! -name .tokuly-data | head -n 1)" ] || existing+=("$media_dir")
fi

differs() { [ -e "$1" ] && ! diff -rq "$1" "$2" >/dev/null 2>&1; }
# What a restore would overwrite in config/: a file that the backup has otherwise, or not at all. The kit
# of a new machine has the README alone there, which is ours.
config_differs=no
if [ -d config ] && [ -d "$settings/config" ]; then
  while IFS= read -r file; do
    cmp -s "$file" "$settings/$file" || config_differs=yes
  done < <(find config -type f ! -path config/README.md)
fi
if [ "$replace" = no ]; then
  [ ${#existing[@]} -eq 0 ] || { echo "this stack already has data (${existing[*]}); add --replace to throw it away" >&2; exit 1; }
  differs .env "$settings/env" && { echo ".env differs from the backup's; add --replace to use the backup's" >&2; exit 1; }
  [ "$config_differs" = no ] || { echo "config/ differs from the backup's; add --replace to use the backup's" >&2; exit 1; }
fi
# Stopped with the settings it was started with.
[ ! -e .env ] || docker compose down
differs .env "$settings/env" && mv .env .env.before-restore
cp -p "$settings/env" .env
if [ -d "$settings/config" ]; then
  [ "$config_differs" = yes ] && rm -rf config.before-restore && mv config config.before-restore
  mkdir -p config && cp -R "$settings/config/." config/
  # Read by the containers' own user (.env stays private).
  chmod 755 config && find config -type f -exec chmod 644 {} +
fi
# A repository named for this run only is where the restored stack backs up to as well,
# unless the backup's settings already say.
[ -z "$(setting TOKULY_BACKUP_DIR)" ] || grep -q '^TOKULY_BACKUP_\(DIR\|REPOSITORY\)=' .env || printf 'TOKULY_BACKUP_DIR=%s\n' "$directory" >>.env

for volume in "${existing[@]}"; do
  case "$volume" in /*) continue ;; esac # the media directory is emptied by the restore itself
  docker volume rm "${project}_$volume" >/dev/null
  echo "Removed the volume $volume"
done

# Creates the volumes (and the containers, not started), then fills them.
docker compose up --no-start
docker compose run --rm -T restore restore-data "$point"
# The database goes back before the migration runs: it is the one that ran then.
docker compose up -d --wait postgres
docker compose run --rm -T restore restore-postgres "$point"
# The migration has run when this returns, and with it ClickHouse has its tables.
docker compose up -d
docker compose run --rm -T restore restore-analytics "$point"
echo "Done. The stack is starting; search results come back while the worker rebuilds the index."
