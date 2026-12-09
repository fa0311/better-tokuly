#!/bin/sh
# Starts Prometheus after writing the targets that depend on a setting (prometheus.yml reads
# them as files): the HTTPS certificate is probed (job `certificate`) only when the public
# address is https, on the edge inside the stack under the site's name; the GPU exporter is
# read (job `gpu`) only where compose.gpu.yaml runs one.
set -eu
mkdir -p /prometheus/targets
case "${TOKULY_PUBLIC_URL:-}" in
  https://*)
    host="${TOKULY_PUBLIC_URL#https://}"; host="${host%%[:/]*}"
    printf '[{"targets":["https://edge:443"],"labels":{"__param_hostname":"%s"}}]\n' "$host" ;;
  *) echo '[]' ;;
esac >/prometheus/targets/certificate.json
if [ -n "${TOKULY_MONITOR_GPU:-}" ]; then echo '[{"targets":["gpu-exporter:9835"]}]'; else echo '[]'; fi >/prometheus/targets/gpu.json
exec /bin/prometheus "$@"
