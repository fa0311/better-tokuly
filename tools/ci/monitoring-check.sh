#!/usr/bin/env bash
# Checks the `monitoring` profile of a running Compose stack (docs/operate/monitoring.md):
# the alert rules pass their tests, Prometheus reads every target, the exporters report the
# host and the containers, and a test alert reaches Alertmanager.
#
#   tools/ci/monitoring-check.sh
set -euo pipefail
cd "$(dirname "$0")/../.."

step() { printf '\n== %s\n' "$*"; }
fail() { printf 'FAILED: %s\n' "$*" >&2; exit 1; }
# query <PromQL> → the result vector as JSON
query() {
  docker compose exec -T prometheus wget -qO- --post-data "query=$1" http://127.0.0.1:9090/api/v1/query | jq -c .data.result
}

step "The alert rules pass their tests"
docker compose run --rm --no-deps -T --entrypoint promtool prometheus test rules /etc/prometheus/tests/alerts_test.yml

step "Prometheus reads every target, and every health check passes"
for _ in $(seq 1 24); do
  down="$(query 'up == 0 or probe_success == 0')"
  # Every job has been read at least once (the first scrape comes within its interval).
  jobs="$(query 'count(count by (job) (up))' | jq -r '.[0].value[1] // "0"')"
  [ "$down" = "[]" ] && [ "$jobs" -ge 10 ] && break
  sleep 5
done
[ "$down" = "[]" ] || fail "targets that are down or fail their health check: $(jq -c '[.[].metric]' <<<"$down")"
[ "$jobs" -ge 10 ] || fail "only $jobs jobs are read"
echo "$jobs jobs, none down"

step "The host and the containers are reported"
# Not asked for here: `tokuly_storage_bytes`. The worker measures the object store once an hour
# from its start, so whether a fresh stack has the series yet is a matter of timing (it failed
# on one architecture and passed on the other). Its own test is in the admin crate.
for expr in \
  'node_filesystem_avail_bytes{mountpoint="/"}' \
  'node_memory_MemAvailable_bytes' \
  'container_memory_working_set_bytes{service="api"}' \
  'container_spec_memory_limit_bytes{service="postgres"} > 0' \
  'container_start_time_seconds{service="worker"}' \
  'tokuly_outbox_oldest_age_seconds' \
  'pg_settings_max_connections' \
  'redis_memory_max_bytes > 0'; do
  for _ in $(seq 1 24); do
    result="$(query "$expr")"
    [ "$result" != "[]" ] && break
    sleep 5
  done
  [ "$result" != "[]" ] || fail "no series for: $expr"
  echo "ok  $expr"
done

step "A test alert reaches Alertmanager"
tools/alert-test.sh
docker compose exec -T alertmanager amtool alert query alertname=TokulyTestAlert --alertmanager.url=http://127.0.0.1:9093 |
  grep -q TokulyTestAlert || fail "Alertmanager does not list the test alert"
echo "listed"

printf '\nMonitoring works.\n'
