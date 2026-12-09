#!/usr/bin/env bash
# Sends a sample alert through the monitoring profile's Alertmanager, to see that the
# addresses set in .env (TOKULY_ALERT_*, docs/operate/monitoring.md) receive it. The alert
# arrives within a minute and resolves by itself after five.
#
#   tools/alert-test.sh
set -euo pipefail
cd "$(dirname "$0")/.."
docker compose exec -T alertmanager amtool alert add TokulyTestAlert severity=warning \
  --annotation='summary="A test alert from Tokuly"' \
  --annotation='description="Sent by tools/alert-test.sh. Nothing is wrong; it resolves by itself."' \
  --alertmanager.url=http://127.0.0.1:9093
echo "Sent. It reaches the configured addresses within a minute; if not, \`docker compose logs alertmanager\` says why."
