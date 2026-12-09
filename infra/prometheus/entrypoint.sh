#!/bin/sh
# Starts Prometheus after writing the one target that depends on a setting: the HTTPS
# certificate is probed (prometheus.yml, job `certificate`) only when the public address is
# https, on the edge inside the stack under the site's name.
set -eu
mkdir -p /prometheus/targets
case "${TOKULY_PUBLIC_URL:-}" in
  https://*)
    host="${TOKULY_PUBLIC_URL#https://}"; host="${host%%[:/]*}"
    printf '[{"targets":["https://edge:443"],"labels":{"__param_hostname":"%s"}}]\n' "$host" ;;
  *) echo '[]' ;;
esac >/prometheus/targets/certificate.json
exec /bin/prometheus "$@"
