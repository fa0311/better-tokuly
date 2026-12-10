#!/usr/bin/env bash
# Puts one kind of bulk data of the Compose stack of this checkout into a directory of
# the host, such as a NAS mount, instead of its Docker volume (docs/operate/hardware.md):
# stops the stack, copies what the volume holds, compares the copy with the original,
# names the directory in `.env` and starts what was running again.
#
#   tools/data-dir.sh <media|recordings|scratch> <directory>
#
#   media        every uploaded file (the volume storage-data)   TOKULY_MEDIA_DIR
#   recordings   live streams being recorded (recordings)        TOKULY_RECORDINGS_DIR
#   scratch      working files of transcodes (scratch)           TOKULY_SCRATCH_DIR
#
# The directory must be empty, and its disk mounted. It gets the marker `.tokuly-data`:
# the services that use it start only when they find it, so a disk that is not mounted
# stops them instead of collecting files in the mount point. The volume is left as it
# was; the last line says how to remove it.
set -euo pipefail
cd "$(dirname "$0")/.."

usage() { echo "usage: tools/data-dir.sh <media|recordings|scratch> <directory>" >&2; exit 2; }
[ $# -eq 2 ] || usage
case "$1" in
  media) volume=storage-data setting=TOKULY_MEDIA_DIR ;;
  recordings) volume=recordings setting=TOKULY_RECORDINGS_DIR ;;
  scratch) volume=scratch setting=TOKULY_SCRATCH_DIR ;;
  *) usage ;;
esac
[ -e .env ] || { echo "no .env here: is this the directory the stack runs from?" >&2; exit 1; }
case "$2" in /*) ;; *) echo "the directory must be an absolute path: $2" >&2; exit 2 ;; esac
mkdir -p "$2"
dir="$(cd "$2" && pwd)"
[ -z "$(ls -A "$dir")" ] || { echo "$dir is not empty" >&2; exit 1; }
current="$(sed -n "s/^$setting=//p" .env | tail -n 1)"
[ -z "$current" ] || { echo "$setting is already $current: move the directory itself, with the stack stopped, and change .env" >&2; exit 1; }

project="${COMPOSE_PROJECT_NAME:-$(docker compose config | sed -n 's/^name: //p')}"
# A container of the database image (it has cp, diff and chown) does the work: the files
# belong to the containers' users, which this user may not be.
image="$(docker compose config --images | grep -m 1 '/postgres:')"

# Everything stops for the copy; a failure starts it again as it was.
running="$(docker compose ps --services --status running)"
trap 'status=$?; [ "$status" -eq 0 ] || [ -z "$running" ] || docker compose start $running >/dev/null' EXIT
[ -z "$running" ] || docker compose stop

if docker volume inspect "${project}_$volume" >/dev/null 2>&1; then
  echo "Copying the volume $volume to $dir"
  docker run --rm -v "${project}_$volume:/from:ro" -v "$dir:/to" "$image" sh -c '
    cp -a /from/. /to/ && chown --reference=/from /to && chmod --reference=/from /to'
  echo "Comparing the copy with the volume"
  docker run --rm -v "${project}_$volume:/from:ro" -v "$dir:/to:ro" "$image" diff -r --no-dereference /from /to \
    || { echo "the copy differs from the volume: $dir is left as it is, .env is unchanged" >&2; exit 1; }
  kept="The volume ${project}_$volume still holds the old copy: once the stack runs well, \`docker volume rm ${project}_$volume\` frees it."
else
  # Nothing to copy: the directory belongs to the user the services run as (10001 in
  # the backend's, the storage's and the media server's images).
  docker run --rm -v "$dir:/to" "$image" sh -c 'chown 10001:10001 /to && chmod 750 /to'
  kept=""
fi
docker run --rm -v "$dir:/to" "$image" sh -c ': >/to/.tokuly-data && chown --reference=/to /to/.tokuly-data'

[ -z "$(tail -c 1 .env)" ] || echo >>.env
printf '%s=%s\n' "$setting" "$dir" >>.env
echo "$setting=$dir is in .env"
[ -z "$running" ] || docker compose up -d
[ -z "$kept" ] || echo "$kept"
