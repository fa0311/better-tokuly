#!/usr/bin/env bash
# The phone flows tagged `stand-in`, with the servers they need on this machine: started here, and stopped after.
# For a stack with tools/ci/outside, which is where that stack and the app find them, and an emulator with the app
# on it (.github/workflows/e2e.yml).
#
#   tools/ci/stand-in-flows.sh <origin of the server> <folder for the results>
#
# Not here: `miniapp-geolocation`, which needs the iOS simulator and a build of its own (its header says how).
set -euo pipefail
cd "$(dirname "$0")/../.."
server=$1 results=$2
domain=outside.tokuly-e2e.example.com
flows=apps/mobile/maestro/flows

pids=()
trap 'kill "${pids[@]}" 2>/dev/null || true' EXIT
# A stand-in, and the port it is there on.
start() {
  local port=$1
  shift
  "$@" > "$results/maestro-$port.log" 2>&1 &
  pids+=($!)
  for _ in $(seq 60); do
    ! (exec 3<> "/dev/tcp/127.0.0.1/$port") 2>/dev/null || return 0
    sleep 0.5
  done
  cat "$results/maestro-$port.log" >&2
  return 1
}
start 58095 node apps/mobile/maestro/news-feed.mjs 58095
start 58097 node apps/mobile/maestro/past.mjs 58097
start 58096 node apps/mobile/maestro/checked.mjs "$server" 58096
start 5180 env TOKULY_MINIAPP_HOSTS="$server" node apps/miniapp-sample/serve.ts

# The mini app's page, in the app's WebView: Chromium's own flags, which a WebView reads on an emulator, say where the
# names are and which CA is theirs (by the key it signs with, the last certificate it sends).
key=$(openssl s_client -connect 127.0.0.1:8444 -servername "p5180.$domain" -showcerts < /dev/null 2>/dev/null |
  awk '/BEGIN CERTIFICATE/ { last = "" } { last = last $0 "\n" } /END CERTIFICATE/ { kept = last } END { printf "%s", kept }' |
  openssl x509 -pubkey -noout | openssl pkey -pubin -outform der | openssl dgst -sha256 -binary | base64)
echo "_ --host-resolver-rules=\"MAP *.$domain 127.0.0.1:8444\" --ignore-certificate-errors-spki-list=$key" > "$results/webview-command-line"
adb push "$results/webview-command-line" /data/local/tmp/webview-command-line
adb shell chmod 644 /data/local/tmp/webview-command-line
adb reverse tcp:8444 tcp:8444

run() {
  local name=$1
  shift
  maestro test --driver-host-port 7001 "$@" --env SERVER="$server" --env MAILPIT=http://localhost:8025 \
    --test-output-dir "$results/mobile-screenshots" --format junit --output "$results/$name.xml" --debug-output "$results/$name"
}
status=0
run maestro "$flows"/{news,map-echo,miniapps,miniapp-pay}.yaml --env OUTSIDE="$domain" \
  --env FEED=http://127.0.0.1:58095 --env PAST=http://localhost:58097 --env MINIAPP=http://127.0.0.1:5180 || status=1
# These have it between the app and the server.
port=${server##*:}
adb reverse "tcp:$port" tcp:58096
# One call each: given several files, Maestro does not find the pictures and videos a flow adds.
for flow in checked unsent; do
  run "maestro-$flow" "$flows/$flow.yaml" --env CHECKED=http://localhost:58096 || status=1
done
adb reverse "tcp:$port" "tcp:$port"
exit "$status"
