#!/usr/bin/env bash
# Checks `.env.example` and the `.env` that `tools/init-env.sh` writes from it on a clean checkout:
#
#   - neither assigns a variable twice (Compose takes the last line and says nothing);
#   - every secret init-env.sh generates is filled in;
#   - Compose, reading that `.env`, runs the profiles `.env.example` names: each of them exists in
#     compose.yaml and adds services, and the stack is the one those profiles select.
#
# Works on a copy in a temporary directory: the checkout's own `.env` and `config/` are not touched.
# Needs `docker compose` (no daemon).
#
#   tools/ci/env-example.sh
set -euo pipefail
cd "$(dirname "$0")/../.."
work="$(mktemp -d)"
trap 'rm -rf "$work"' EXIT
failed=0
fail() { echo "env-example: $*" >&2; failed=1; }

# The names a file assigns, one per uncommented line.
assigned() { sed -nE 's/^[[:space:]]*(export[[:space:]]+)?([A-Za-z_][A-Za-z0-9_]*)=.*/\2/p' "$1"; }
twice() { assigned "$1" | sort | uniq -d | xargs; }

names="$(twice .env.example)"
[ -z "$names" ] || fail ".env.example assigns more than once: $names (a second line replaces the first)"

mkdir -p "$work/tools"
cp .env.example "$work/"
cp tools/init-env.sh "$work/tools/"
"$work/tools/init-env.sh" >/dev/null
env="$work/.env"

names="$(twice "$env")"
[ -z "$names" ] || fail "the .env written by tools/init-env.sh assigns more than once: $names"
secrets="$(sed -nE 's/^SECRETS=\((.*)\)$/\1/p' tools/init-env.sh)"
[ -n "$secrets" ] || fail "tools/init-env.sh no longer lists its secrets as SECRETS=(…)"
for name in $secrets; do
  grep -Eq "^$name=.+" "$env" || fail "tools/init-env.sh left $name empty (is it still in .env.example as '$name='?)"
done

# The services Compose would run, reading the given env file and the profiles given after it.
services() {
  local file="$1"; shift
  # Empty when no profile is given, which bash 3.2 (macOS) takes for unset: hence `${flags[@]+…}` below.
  local flags=()
  for profile in "$@"; do flags+=(--profile "$profile"); done
  env -u COMPOSE_PROFILES -u COMPOSE_FILE docker compose --project-directory . --env-file "$file" -f compose.yaml \
    ${flags[@]+"${flags[@]}"} config --services | sort
}
# The profiles .env.example names, whichever of its lines names them.
profiles="$(sed -n 's/^COMPOSE_PROFILES=//p' .env.example | tr ',' '\n' | sed '/^$/d' | sort -u | xargs)"
grep -v '^COMPOSE_PROFILES=' "$env" > "$work/no-profiles.env"
base="$(services "$work/no-profiles.env")"
for profile in $profiles; do
  [ "$(services "$work/no-profiles.env" "$profile")" != "$base" ] ||
    fail ".env.example names the Compose profile '$profile', which adds no service of compose.yaml"
done
# shellcheck disable=SC2086 # one argument per profile
[ "$(services "$env")" = "$(services "$work/no-profiles.env" $profiles)" ] ||
  fail "the .env written by tools/init-env.sh does not run the profiles .env.example names (${profiles:-none})"

[ "$failed" = 0 ] || exit 1
echo "env-example: .env.example assigns each variable once; tools/init-env.sh fills every secret and runs the profiles: ${profiles:-none}"
