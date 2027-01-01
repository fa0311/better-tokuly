#!/usr/bin/env bash
# What a server of `dev.sh api-here <name>` has in the shared services, and how all of it goes. Sourced by
# dev.sh, whose functions and settings it uses. Bash 3.2 (macOS) runs it too.
#
# The name gives everything its place (`own_places`): a PostgreSQL and a ClickHouse database, event streams,
# search indexes, two buckets, a Valkey database. $RUN/<name>.server says which ports, Valkey database and
# PostgreSQL database the name got; the screenshot gallery reads it too (tools/screens/own-server.ts). A server of its own shares nothing it writes, so removing a place takes nothing of anybody else's.

own_places() { # <name>: sets OWN_DB, OWN_BUS (streams; the indexes' prefix is it and `_`), OWN_BUCKET
  local LC_ALL=C
  OWN_DB=tokuly_${1//[^a-z0-9_]/_}
  OWN_BUS=${1//[^a-zA-Z0-9_]/_}
  OWN_BUCKET=$(printf %s "$1" | tr 'A-Z' 'a-z' | tr -c 'a-z0-9' '-')
}
# Names whose places are the shared server's (`tokuly_dev`) or a test run's (backend/crates/testkit).
own_name_free() { # <name>
  case "$1" in '' | [!A-Za-z0-9]* | *[!A-Za-z0-9._-]*) echo "dev.sh: a name is [A-Za-z0-9._-]+ and starts with a letter or a digit" >&2; return 1 ;; esac
  own_places "$1"
  case "$OWN_DB" in
    tokuly_dev | tokuly_test_*) echo "dev.sh: $1 is not a name for a server of your own: $OWN_DB is the shared server's or a test's" >&2; return 1 ;;
  esac
}
own_recorded() { sed -n "s/^$2=//p" "$RUN/$1.server" 2>/dev/null || true; } # <name> port|web|valkey|database

# The process that is about to start the server <kind>-<name> (dev.sh, `claim`), if it still is.
own_starting() { # <kind-name>
  local pid started
  read -r pid started 2>/dev/null <"$RUN/$1.starting" && kill -0 "$pid" 2>/dev/null &&
    [ "$(started_at "$pid" | sed 's/ *$//')" = "$started" ] && echo "$pid"
}
# The servers of a name that run or are about to, as `api-<name>`…; a pid file whose process is another one by now is none.
own_running() { # <name>
  local kind pid
  for kind in api web metro mediamtx; do
    ! own_starting "$kind-$1" >/dev/null || { echo "$kind-$1"; continue; }
    pid=$(cat "$RUN/$kind-$1.pid" 2>/dev/null) || continue
    kill -0 "$pid" 2>/dev/null && [ "$(started_at "$pid")" = "$(cat "$RUN/$kind-$1.start" 2>/dev/null)" ] && echo "$kind-$1"
  done
  return 0
}
own_infra() { eval "$("$REPO/tools/dev/infra.sh" env)"; OWN_ADMIN_URL=$TOKULY_DATABASE_URL; }
own_clickhouse() { curl -fsS "$TOKULY_CLICKHOUSE_URL/" --user "$TOKULY_CLICKHOUSE_USER:$TOKULY_CLICKHOUSE_PASSWORD" --data-binary "$1"; }
own_s3() { # <path> <curl arguments…>: prints the status, the answer goes to nobody
  local path=$1; shift
  curl -sS -o /dev/null -w '%{http_code}' --aws-sigv4 aws:amz:us-east-1:s3 --user "$TOKULY_S3_ACCESS_KEY:$TOKULY_S3_SECRET_KEY" "$@" "$TOKULY_S3_ENDPOINT/$path"
}
own_valkey() { local n=$1; shift; valkey-cli -u "${TOKULY_VALKEY_URL%/}/$n" "$@"; } # <number> <command…>

# Valkey's databases 2 to 14: 0 is the shared server's, 15 the tests'. One belongs to the name whose record
# has it, or to whoever is connected to it (a server started by an older dev.sh has no record).
own_valkey_of_nobody() { # prints the numbers
  local clients n
  clients=$(own_valkey 0 client list) || return 1
  for n in 2 3 4 5 6 7 8 9 10 11 12 13 14; do
    grep -qsx "valkey=$n" "$RUN"/*.server && continue
    case "$clients" in *" db=$n "*) continue ;; esac
    echo "$n"
  done
}
# Gives the name its Valkey database (the one it has, else an unused one, emptied) and writes the record.
own_record() { # <name> <port> <web port>: sets OWN_VALKEY; after own_places
  exec 6>"$RUN/names.lock"; flock 6
  OWN_VALKEY=$(own_recorded "$1" valkey)
  if [ -z "$OWN_VALKEY" ]; then
    OWN_VALKEY=$(own_valkey_of_nobody | sed -n 1p)
    [ -n "$OWN_VALKEY" ] || {
      echo "dev.sh: every Valkey database for own servers has a name; drop one that nobody needs: dev.sh api-here-list" >&2; exit 1
    }
    own_valkey "$OWN_VALKEY" flushdb >/dev/null
  fi
  printf 'port=%s\nweb=%s\nvalkey=%s\ndatabase=%s\n' "$2" "$3" "$OWN_VALKEY" "$OWN_DB" >"$RUN/$1.server"
  exec 6>&-
}
# The media bucket of the API at a port: its own when `api-here` started it, else the shared one.
own_media_bucket() { # <port>
  local f name
  f=$(grep -lsx "port=$1" "$RUN"/*.server | sed -n 1p) || true
  [ -n "$f" ] || { echo tokuly-media; return; }
  name=${f##*/}; own_places "${name%.server}"; echo "tokuly-media-$OWN_BUCKET"
}

# Refuses a web server for an API that is not there: which bucket its media is in is known once `api-here` has
# started it, and until then the shared one would be taken, whose pictures are other ones (404).
own_api_known() { # <port>
  grep -qsx "port=$1" "$RUN"/*.server || "$REPO/tools/dev/port-open" "$1" || {
    echo "dev.sh: there is no API at port $1, so where its media lies is not known: start it first (api-here <name> $1 <web port>)" >&2; exit 1
  }
}

# Who uses the places of a name, once its own servers are stopped: another name that is written the same
# there (`slot-3`, `slot_3`), or a server without a pid file. Prints nothing when nobody does.
own_in_use() { # <name>
  local f other db bus bucket port valkey n found=
  own_places "$1"; db=$OWN_DB; bus=$OWN_BUS; bucket=$OWN_BUCKET
  for f in "$RUN"/api-*.pid; do
    [ -f "$f" ] || continue
    other=${f##*/api-}; other=${other%.pid}
    [ "$other" != "$1" ] || continue
    own_places "$other"
    if [ "$OWN_DB" = "$db" ] || [ "$OWN_BUS" = "$bus" ] || [ "$OWN_BUCKET" = "$bucket" ]; then
      [ -z "$(own_running "$other")" ] || { found=1; echo "$other runs"; }
    fi
  done
  own_places "$1"
  [ -z "$found" ] || return 0
  n=$(psql "$OWN_ADMIN_URL" -qAtc "SELECT count(*) FROM pg_stat_activity WHERE datname = '$OWN_DB'") || { echo "PostgreSQL does not answer"; return 0; }
  [ "$n" = 0 ] || echo "$n connections to the database $OWN_DB"
  port=$(own_recorded "$1" port)
  if [ -n "$port" ] && "$REPO/tools/dev/port-open" "$port"; then echo "something listens on its port $port"; fi
  valkey=$(own_recorded "$1" valkey)
  if [ -n "$valkey" ]; then
    case "$(own_valkey 0 client list)" in *" db=$valkey "*) echo "somebody is connected to its Valkey database $valkey" ;; esac
  fi
}

# Stops the servers of a name and removes everything they made. Refused, with nothing removed, for the shared
# servers' names, for a name whose server another checkout runs, and while anybody uses its places.
own_drop() { # <name>
  local name=$1 mine owner running kind f n status used='' gone=''
  own_name_free "$name" || exit 1
  mine=$(git rev-parse --show-toplevel); owner=$(cat "$RUN/$name.checkout" 2>/dev/null || true)
  running=$(own_running "$name")
  if [ -n "$running" ] && [ "$owner" != "$mine" ]; then
    echo "dev.sh: $name runs for ${owner:-an unknown checkout} (${running//$'\n'/ }): not touched" >&2; exit 1
  fi
  own_infra
  for kind in api mediamtx web metro; do stop_here "$kind-$name"; done
  for _ in 1 2 3 4 5; do used=$(own_in_use "$name"); [ -n "$used" ] || break; sleep 1; done
  [ -z "$used" ] || { echo "dev.sh: $name is in use, nothing removed: $used" >&2; exit 1; }

  own_places "$name"
  if [ "$(psql "$OWN_ADMIN_URL" -qAtc "SELECT 1 FROM pg_database WHERE datname = '$OWN_DB'")" = 1 ]; then
    psql "$OWN_ADMIN_URL" -qc "DROP DATABASE \"$OWN_DB\"" >/dev/null; echo "PostgreSQL: $OWN_DB"; gone=1
  fi
  if [ "$(own_clickhouse "SELECT count() FROM system.databases WHERE name = '$OWN_DB'")" = 1 ]; then
    own_clickhouse "DROP DATABASE \`$OWN_DB\` SYNC" >/dev/null; echo "ClickHouse: $OWN_DB"; gone=1
  fi
  used=$(node "$REPO/tools/agent/machine/own-server.mjs" drop "$OWN_BUS")
  if [ -n "$used" ]; then echo "$used"; gone=1; fi
  for f in "tokuly-media-$OWN_BUCKET" "tokuly-private-$OWN_BUCKET"; do
    [ "$(own_s3 "$f" -I)" = 200 ] || continue
    # RustFS deletes a bucket with what is in it when told to.
    status=$(own_s3 "$f" -X DELETE -H 'x-rustfs-force-delete: true')
    [ "$status" = 204 ] || { echo "dev.sh: the object store answered $status to deleting $f" >&2; exit 1; }
    echo "bucket: $f"; gone=1
  done
  # Under the lock of the names: nobody is given a database while it is emptied.
  exec 6>"$RUN/names.lock"; flock 6
  rm -f "${RUN:?}/${name:?}.server"
  for n in $(own_valkey_of_nobody); do
    [ "$(own_valkey "$n" dbsize)" = 0 ] && continue
    echo "Valkey database $n: $(own_valkey "$n" dbsize) keys"; own_valkey "$n" flushdb >/dev/null; gone=1
  done
  for f in "${RUN:?}/${name:?}.checkout" "$RUN/tokuly-$name.toml" \
    "${LOGS:?}"/{api,mediamtx,web,metro}-"$name".log "$LOGS/web-$name-build.log"; do
    [ -f "$f" ] || continue
    rm -f "${f:?}"; echo "file: $f"; gone=1
  done
  if [ -d "${TOKULY_DEV_HOME:?}/data/mediamtx-${name:?}" ]; then
    rm -rf "${TOKULY_DEV_HOME:?}/data/mediamtx-${name:?}"; echo "recordings: $TOKULY_DEV_HOME/data/mediamtx-$name"; gone=1
  fi
  exec 6>&-
  [ -n "$gone" ] || echo "nothing of $name was left"
}

# Every name that has something here, whether it runs and whose it is; for finding what earlier servers left.
own_list() {
  local places names f name id ids='' state known used
  own_infra
  places=$(
    psql "$OWN_ADMIN_URL" -qAtc "SELECT 'database ' || datname FROM pg_database"
    own_clickhouse 'SHOW DATABASES' | sed 's/^/clickhouse /'
    node "$REPO/tools/agent/machine/own-server.mjs" list
  )
  names=$(
    for f in "$RUN"/*.checkout "$RUN"/*.server "$TOKULY_DEV_HOME"/data/mediamtx-* "$LOGS"/api-*.log; do
      [ -e "$f" ] || continue
      f=${f##*/}; f=${f#mediamtx-}; f=${f#api-}; f=${f%.checkout}; f=${f%.server}; echo "${f%.log}"
    done | sort -u
  )
  for name in $names; do own_places "$name"; ids="$ids $OWN_BUS"; done
  # A place whose name no file knows is shown under what it is called there.
  known=$(printf '%s\n' "$places" | sed -nE 's/^(database|clickhouse) tokuly_(.+)$/\2/p; s/^stream (.+)_[A-Z]+$/\1/p; s/^index (.+)__[a-z_]+$/\1/p' | sort -u)
  for id in $known; do
    case "$id" in T[0-9]*) continue ;; esac
    case " $ids " in *" $id "*) ;; *) names="$names $id" ;; esac
  done
  for name in $names; do
    own_name_free "$name" 2>/dev/null || continue
    state=$(own_running "$name"); used=
    if [ -n "$state" ]; then state="RUNS (${state//$'\n'/ })"
    else
      used=$(own_in_use "$name"); state=stopped
      [ -z "$used" ] || state="IN USE (${used//$'\n'/, })"
    fi
    own_places "$name"
    printf '%-18s %s; checkout: %s; has:%s\n' "$name" "$state" "$(cat "$RUN/$name.checkout" 2>/dev/null || echo unknown)" \
      "$(printf '%s\n' "$places" | awk -v db="$OWN_DB" -v bus="$OWN_BUS" '
        $1 == "database" && $2 == db { printf " PostgreSQL" } $1 == "clickhouse" && $2 == db { printf " ClickHouse" }
        $1 == "stream" && index($2, bus "_") == 1 && substr($2, length(bus) + 2) ~ /^[A-Z]+$/ { s++ }
        $1 == "index" && index($2, bus "__") == 1 { i++ }
        END { if (s) printf " %d streams", s; if (i) printf " %d indexes", i }')"
  done
}

# The version of the API that the server at port $1 answers with, once it answers. Fails when its process ($2) ends first,
# or after two minutes.
api_version_at() {
  local end=$((SECONDS + 120)) version
  while kill -0 "$2" 2>/dev/null && [ "$SECONDS" -lt "$end" ]; do
    version=$(curl -s -m 5 -D - -o /dev/null "http://127.0.0.1:$1/healthz" | tr -d '\r' | sed -n 's/^[Tt]okuly-[Aa][Pp][Ii]-[Vv]ersion: //p')
    [ -z "$version" ] || { echo "$version"; return 0; }
    sleep 0.3
  done
  return 1
}
# Whether version $1 (MAJOR.MINOR) is older than $2.
older_version() { [ "$1" != "$2" ] && [ "$(printf '%s\n' "$1" "$2" | sort -t. -k1,1n -k2,2n | head -1)" = "$1" ]; }
