#!/usr/bin/env bash
# What the phone flows need on a server and cannot make themselves: a flow's script sends text, no file.
# Everything else a flow needs it makes itself (docs/develop/testing.md). Through the API, as anybody
# would: nothing here needs a setting a release would not start with.
#
#   tools/ci/flow-world.sh [<origin>]        default http://localhost
#
#   a video everybody may see      group-rooms: a watch party is started with one
#
# Run it once on a new stack; run again it adds another. Exits non-zero when something is not there in the end.
set -euo pipefail
cd "$(dirname "$0")/../.."
ORIGIN="${1:-http://localhost}"
WORK="$(mktemp -d)"; trap 'rm -rf "$WORK"' EXIT
# shellcheck source=tools/ci/api.sh
. tools/ci/api.sh

# sign_up <handle> → its access token
sign_up() {
  rpc tokuly.identity.v1.AuthService/SignUp "{\"email\":\"$1@e2e.tokuly.test\",\"password\":\"tokuly-e2e-pass\",\"handle\":\"$1\",\"displayName\":\"Flow World\",\"birthdate\":\"2000-04-02\",\"acceptTerms\":true}" | jq -r .accessToken
}

handle="world_$(date +%s)_$((RANDOM % 1000))"
token="$(sign_up "$handle")"
rpc tokuly.video.v1.ChannelService/CreateChannel "{\"handle\":\"$handle\",\"name\":\"Flow World\"}" "$token" >/dev/null
asset="$(upload apps/mobile/maestro/fixtures/short.mp4 video/mp4 ASSET_PURPOSE_VIDEO "$token")"
video="$(rpc tokuly.video.v1.VideoService/CreateVideo "{\"assetId\":\"$asset\",\"title\":\"A video to watch together\",\"visibility\":\"VISIBILITY_PUBLIC\"}" "$token" | jq -r .video.summary.id)"
state=''
for _ in $(seq 1 90); do
  state="$(rpc tokuly.video.v1.VideoService/GetVideo "{\"videoId\":\"$video\"}" "$token" | jq -r .video.summary.processing)"
  case "$state" in PROCESSING_STATE_READY) break ;; PROCESSING_STATE_FAILED) fail "the server could not make the video" ;; esac
  sleep 2
done
[ "$state" = PROCESSING_STATE_READY ] || fail "the video was not ready after three minutes ($state)"
rpc tokuly.video.v1.VideoService/PublishVideo "{\"videoId\":\"$video\"}" "$token" >/dev/null
# As a flow's new account finds it: a stranger, on the page a party's video is picked from.
stranger="$(sign_up "${handle}_s")"
rpc tokuly.video.v1.VideoFeedService/GetHomeFeed '{}' "$stranger" | jq -e --arg id "$video" '.videos // [] | any(.id == $id)' >/dev/null ||
  fail "a new account does not find the video at the top of the videos' home"
echo "flow-world: a video everybody may see is there (of @$handle)"
