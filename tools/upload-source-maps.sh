#!/usr/bin/env bash
# Gives the operator's error tracker (TOKULY_ADMIN_ERROR_TRACKER_DSN, docs/operate/monitoring.md) the
# source maps of the web and the app, so the stacks it shows name Tokuly's source instead of the
# built files. Run it once after every update, from the directory with compose.yaml.
#
#   tools/upload-source-maps.sh                    the web and the app of TOKULY_VERSION
#   tools/upload-source-maps.sh web [<image>]      the web alone (default: the image compose.yaml runs)
#   tools/upload-source-maps.sh app <version>      the app alone, of any release
#   tools/upload-source-maps.sh app <file.tar.gz>  the same from a downloaded tokuly-<version>-app-source-maps.tar.gz
#
# From .env or the environment, under the names sentry-cli gives them:
#   SENTRY_URL          the tracker's address (https://errors.example.com)
#   SENTRY_ORG          the organization's slug
#   SENTRY_PROJECT      the project's slug
#   SENTRY_AUTH_TOKEN   a token of the tracker that may write releases (project:releases, project:write)
#
# The web's maps are in its image, in a folder the web server does not serve; the app's are a file of
# the release. Both go to that tracker and nowhere else. Needs Docker, curl and tar.
set -euo pipefail
cd "$(dirname "$0")/.."

# Version 3: version 4 writes an ID into every script it uploads, which moves the lines away from those
# of the scripts people run.
CLI_IMAGE=getsentry/sentry-cli:3.8.4
RELEASES=https://github.com/fa0311/better-tokuly/releases/download

# The value of $1 in the environment, or in .env.
setting() {
  if [ -n "${!1:-}" ]; then printf '%s' "${!1}"; return; fi
  [ -f .env ] || return 0
  sed -n "s/^$1=//p" .env | tail -1 | sed "s/^\([\"']\)\(.*\)\1\$/\2/"
}

for name in SENTRY_URL SENTRY_ORG SENTRY_PROJECT SENTRY_AUTH_TOKEN; do
  value="$(setting "$name")"
  [ -n "$value" ] || { echo "$name is not set (in .env or the environment): nothing was uploaded" >&2; exit 1; }
  export "$name=$value"
done

work="$(mktemp -d)"
trap 'rm -rf "$work"' EXIT

# Uploads the folder $1: its file `release` names the build as the reports do; the maps lie beside
# the built files, under the address the reports give those (`app:///…`).
upload() {
  local folder=$1 release
  release="$(cat "$folder/release")"
  rm "$folder/release"
  echo "$release"
  docker run --rm --network host --user "$(id -u):$(id -g)" -e SENTRY_URL -e SENTRY_ORG -e SENTRY_PROJECT -e SENTRY_AUTH_TOKEN \
    -v "$folder:/work:ro" "$CLI_IMAGE" sourcemaps upload --release "$release" --url-prefix app:/// /work
}

web() {
  local image=$1 container
  mkdir "$work/web"
  container="$(docker create "$image")"
  docker cp -q "$container:/app/source-maps/." "$work/web"
  docker cp -q "$container:/app/public/assets/." "$work/web/assets"
  docker rm "$container" >/dev/null
  # Only the scripts: pictures and fonts have no map.
  find "$work/web/assets" -type f ! -name '*.js' ! -name '*.js.map' -delete
  upload "$work/web"
}

app() {
  local archive=$1
  if [ ! -f "$archive" ]; then
    curl -fsSL -o "$work/app.tar.gz" "$RELEASES/v$1/tokuly-$1-app-source-maps.tar.gz" \
      || { echo "there are no source maps of an app $1 among the releases" >&2; return 1; }
    archive="$work/app.tar.gz"
  fi
  mkdir "$work/app"
  tar -C "$work/app" -xzf "$archive"
  upload "$work/app"
}

version="$(setting TOKULY_VERSION)"
version="${version:-edge}"
image="$(setting TOKULY_IMAGES)"
image="${image:-ghcr.io/fa0311/better-tokuly}/web:$version"
case "${1:-}" in
  web) web "${2:-$image}" ;;
  app) app "${2:?the version of the app, or its archive}" ;;
  "")
    web "$image"
    case "$version" in
      [0-9]*.*) app "$version" ;;
      *) echo "$version is no release: the app's maps are of a release (tools/upload-source-maps.sh app <version>)" ;;
    esac ;;
  *) sed -n '2,20p' "$0" | sed 's/^# \{0,1\}//'; exit 1 ;;
esac
