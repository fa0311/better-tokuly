#!/usr/bin/env bash
# Upgrades the schema of the latest release to this checkout's, the way
# `tokuly migrate` does: the job queue's schema as each version's library brings it,
# the release's files in order, then the files added
# since (each in its own transaction, except those starting with
# `-- no-transaction`, which are sent as one statement outside one). The
# upgraded schema must equal a fresh install's. The release is the highest
# stable tag that is not on this commit, so the commit being tagged is checked
# against the release before it; while there is no stable one, the highest release
# candidate, which is what people run until then (upgrades from an alpha or a beta are not
# supported). Without either it fails: a check that compared nothing has not passed.
#
# The release's schema comes with rows: its demo data (tools/ci/demo-data.sh, the
# release's own unless a file is given), so that a change that only fails on a
# filled table (a NOT NULL column without a DEFAULT) fails here. A release without
# demo data is upgraded from its files and empty tables, with a warning.
#
#   tools/ci/migrations-upgrade.sh <postgres URL> [<demo data>]   a server it may create and drop databases on
set -euo pipefail
cd "$(dirname "$0")/../.."
. tools/lib/sha256.sh
[ $# -ge 1 ] && [ $# -le 2 ] || { echo "usage: tools/ci/migrations-upgrade.sh <postgres URL> [<demo data>]" >&2; exit 2; }
SERVER="$1" DEMO="${2:-}"
DIR=backend/migrations
export PGOPTIONS="-c client_min_messages=warning"

# sqlx knows a migration by its number: a second file with the same one fails on every database.
shared="$(git ls-files "$DIR/*.sql" | sed 's|.*/\([0-9]*\)_.*|\1|' | sort | uniq -d)"
[ -z "$shared" ] || { echo "More than one migration file has the number: ${shared//$'\n'/ }" >&2; exit 1; }

tags="$(git tag --list 'v[0-9]*' --no-contains HEAD | sort -V)"
release="$(grep -v -- - <<<"$tags" | tail -1 || true)"
[ -n "$release" ] || release="$(grep -- '-rc\.' <<<"$tags" | tail -1 || true)"
[ -n "$release" ] || { echo "No release to upgrade from among this checkout's tags (git fetch --tags): nothing was compared." >&2; exit 1; }
echo "Upgrading from $release"

# Lines into an array without `mapfile`, which a Mac's bash (3.2) has not.
released=() current=() added=()
while IFS= read -r file; do released+=("$file"); done < <(git ls-tree --name-only "$release" "$DIR/" | grep '\.sql$' | sort)
while IFS= read -r file; do current+=("$file"); done < <(git ls-files "$DIR/*.sql" | sort)
while IFS= read -r file; do added+=("$file"); done < <(comm -13 <(printf '%s\n' "${released[@]}") <(printf '%s\n' "${current[@]}"))
git diff --quiet "$release" -- "${released[@]}" || { echo "Released migrations were edited since $release:" >&2; git diff --stat "$release" -- "${released[@]}" >&2; exit 1; }

WORK="$(mktemp -d)"
database() { printf '%s/%s' "${SERVER%/*}" "$1"; }
cleanup() { for db in upgraded fresh; do psql -q "$SERVER" -c "DROP DATABASE IF EXISTS tokuly_migrations_$db" >/dev/null || true; done; rm -rf "$WORK"; }
trap cleanup EXIT

# apply <database> <file>…
apply() {
  local url; url="$(database "$1")"; shift
  for file in "$@"; do
    if head -n 1 "$file" | grep -q '^-- no-transaction'; then
      psql -q -X -v ON_ERROR_STOP=1 "$url" -c "$(cat "$file")" || { echo "FAILED: $file" >&2; exit 1; }
    else
      psql -q -X -v ON_ERROR_STOP=1 -1 "$url" -f "$file" || { echo "FAILED: $file" >&2; exit 1; }
    fi
  done
}

# job_queue <database> <Cargo.lock>: the schema of the job queue, which its library migrates and not
# our files (docs/develop/backend/jobs.md), as the version in that lock file brings it: the crate's own
# SQL, as graphile_worker_migrations' runner.rs applies it, from where the database is.
job_queue() {
  local url version sum dir file number breaking; url="$(database "$1")"
  read -r version sum < <(awk '/^name = /{ours = $3 == "\"graphile_worker_migrations\""} ours && /^version = /{v = $3} ours && /^checksum = /{print v, $3}' "$2" | tr -d '"') ||
    { echo "$1: this release has no job queue in its database"; return 0; }
  dir="$WORK/graphile_worker_migrations-$version"
  if [ ! -d "$dir" ]; then
    curl -fsSL --retry 3 -o "$dir.crate" "https://static.crates.io/crates/graphile_worker_migrations/graphile_worker_migrations-$version.crate"
    verify_sha256 "$sum" "$dir.crate"
    tar -xzf "$dir.crate" -C "$WORK"
  fi
  psql -q -X -v ON_ERROR_STOP=1 "$url" <<'SQL'
CREATE SCHEMA IF NOT EXISTS graphile_worker;
CREATE TABLE IF NOT EXISTS graphile_worker.migrations (id int PRIMARY KEY, ts timestamptz DEFAULT now() NOT NULL, breaking boolean NOT NULL DEFAULT false);
SQL
  for file in "$dir"/src/sql/m[0-9]*.sql; do
    number="$((10#$(basename "$file" .sql | tr -d m)))"
    [ -z "$(psql -XAt "$url" -c "SELECT 1 FROM graphile_worker.migrations WHERE id >= $number LIMIT 1")" ] || continue
    if grep -q '^-- graphile-worker-rs:breaking' "$file"; then breaking=true; else breaking=false; fi
    { sed 's/:GRAPHILE_WORKER_SCHEMA/graphile_worker/g' "$file"; echo ";INSERT INTO graphile_worker.migrations (id, breaking) VALUES ($number, $breaking);"; } |
      psql -q -X -v ON_ERROR_STOP=1 -1 "$url" -f - >/dev/null || { echo "FAILED: $file" >&2; exit 1; }
  done
}

for db in upgraded fresh; do
  psql -q "$SERVER" -c "DROP DATABASE IF EXISTS tokuly_migrations_$db" -c "CREATE DATABASE tokuly_migrations_$db"
done
if [ -z "$DEMO" ] && tools/ci/demo-data.sh fetch "$release" "$WORK/demo.dump"; then DEMO="$WORK/demo.dump"; fi
echo "== $release"
git show "$release:backend/Cargo.lock" > "$WORK/released.lock"
job_queue tokuly_migrations_upgraded "$WORK/released.lock"
apply tokuly_migrations_upgraded "${released[@]}"
if [ -n "$DEMO" ]; then
  echo "== its demo data"
  # The data must be of the release: exactly its files applied, no more.
  applied="$(pg_restore --data-only --table=_sqlx_migrations -f - "$DEMO" | sed -n '/^COPY /,/^\\\.$/p' | sed '1d;$d' | cut -f1 | sort -n)"
  expected="$(printf '%s\n' "${released[@]##*/}" | sed 's/_.*//; s/^0*//' | sort -n)"
  [ "$applied" = "$expected" ] || { echo "The demo data is not of $release's migrations:" >&2; diff <(echo "$expected") <(echo "$applied") >&2; exit 1; }
  # What the files put in the tables makes way for the rows of the demo (sqlx's own table
  # is not in an install made with psql). The schema stays the files': a restored one
  # prints some constraints differently.
  psql -q -X -v ON_ERROR_STOP=1 "$(database tokuly_migrations_upgraded)" <<'SQL'
SELECT 'TRUNCATE ' || string_agg(format('%I.%I', n.nspname, c.relname), ', ') || ' CASCADE'
FROM pg_class c JOIN pg_namespace n ON n.oid = c.relnamespace
WHERE c.relkind IN ('r', 'p') AND n.nspname NOT IN ('pg_catalog', 'information_schema', 'graphile_worker')
  AND NOT EXISTS (SELECT FROM pg_depend d WHERE d.classid = 'pg_class'::regclass AND d.objid = c.oid AND d.deptype = 'e')
\gexec
SQL
  pg_restore --data-only --disable-triggers --no-owner --exit-on-error -N graphile_worker -d "$(database tokuly_migrations_upgraded)" \
    -L <(pg_restore -l "$DEMO" | grep -v ' _sqlx_migrations ') "$DEMO"
else
  echo "::warning::No demo data of $release: the upgrade runs on empty tables."
fi
echo "== added since: ${added[*]:-none}"
job_queue tokuly_migrations_upgraded backend/Cargo.lock
[ ${#added[@]} -eq 0 ] || apply tokuly_migrations_upgraded "${added[@]}"
echo "== fresh install"
job_queue tokuly_migrations_fresh backend/Cargo.lock
apply tokuly_migrations_fresh "${current[@]}"

for db in upgraded fresh; do
  pg_dump --schema-only --no-owner "$(database "tokuly_migrations_$db")" | grep -v '^\\\(un\)\?restrict ' > "$WORK/$db.sql"
done
diff -u "$WORK/fresh.sql" "$WORK/upgraded.sql" || { echo "The upgraded schema differs from a fresh install's (above)." >&2; exit 1; }
echo "The schema of $release upgrades to this checkout's: ${#added[@]} files added since, $(grep -c '^CREATE TABLE ' "$WORK/fresh.sql") tables compared."
