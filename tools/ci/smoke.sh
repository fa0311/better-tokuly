#!/usr/bin/env bash
# End-to-end check of a running stack (`docker compose up`): the things that only work
# when every service is wired to the others correctly.
#
#   tools/ci/smoke.sh [<origin>]        default http://localhost
#
# Environment: MAILPIT_URL (default http://localhost:8025) for the mail check.
# Exits non-zero at the first failed check, naming it.
set -euo pipefail

ORIGIN="${1:-http://localhost}"
MAILPIT_URL="${MAILPIT_URL:-http://localhost:8025}"
WORK="$(mktemp -d)"; trap 'rm -rf "$WORK"' EXIT

step() { printf '\n== %s\n' "$*"; }
fail() { printf 'FAILED: %s\n' "$*" >&2; exit 1; }

# rpc <Service/Method> <json body> [<access token>] → response JSON on stdout
rpc() {
  local procedure="$1" body="$2" token="${3:-}" auth=()
  [ -n "$token" ] && auth=(-H "authorization: Bearer $token")
  local status
  status="$(curl -sS -o "$WORK/response.json" -w '%{http_code}' -X POST "$ORIGIN/api/$procedure" -H 'content-type: application/json' "${auth[@]}" -d "$body")"
  [ "$status" = 200 ] || fail "$procedure answered HTTP $status: $(head -c 400 "$WORK/response.json")"
  cat "$WORK/response.json"
}

step "The web app is served through the edge"
page="$(curl -fsS "$ORIGIN/")" || fail "the landing page did not load"
grep -q '<html' <<<"$page" || fail "the landing page is not HTML"
# Every script and stylesheet the page links must exist (a build whose server and client
# halves disagree about file names renders a page without styles).
assets="$(grep -oE '(src|href)="/[^"]+\.(js|css)"' <<<"$page" | cut -d'"' -f2 | sort -u)"
[ -n "$assets" ] || fail "the landing page links no scripts or stylesheets"
for asset in $assets; do
  curl -fsS -o /dev/null "$ORIGIN$asset" || fail "$asset, linked by the landing page, did not load"
done

step "Sign-up, sign-in and an authenticated call"
handle="smoke_$(date +%s)_$RANDOM"
signup="$(rpc tokuly.identity.v1.AuthService/SignUp "{\"email\":\"$handle@smoke.tokuly.test\",\"password\":\"correct horse battery\",\"handle\":\"$handle\",\"displayName\":\"Smoke\",\"birthdate\":\"2000-04-02\",\"acceptTerms\":true}")"
token="$(jq -r .accessToken <<<"$signup")"
[ -n "$token" ] && [ "$token" != null ] || fail "sign-up returned no access token"
me="$(rpc tokuly.identity.v1.AccountService/GetMe '{}' "$token")"
[ "$(jq -r .me.user.handle <<<"$me")" = "$handle" ] || fail "GetMe did not return the new account"
rpc tokuly.identity.v1.AuthService/SignIn "{\"identifier\":\"$handle\",\"password\":\"correct horse battery\"}" >/dev/null

step "The verification mail arrived"
for _ in $(seq 1 30); do
  if curl -fsS "$MAILPIT_URL/api/v1/search?query=to:$handle@smoke.tokuly.test" | jq -e '.messages | length > 0' >/dev/null; then mail=ok; break; fi
  sleep 2
done
[ "${mail:-}" = ok ] || fail "no mail for the new account reached Mailpit"

step "Upload an image the way a browser does, and fetch it back through /media"
# A 64x64 PNG generated here, so the check needs no fixture file.
python3 - "$WORK/avatar.png" <<'PY'
import struct, sys, zlib
def chunk(kind, data):
    return struct.pack(">I", len(data)) + kind + data + struct.pack(">I", zlib.crc32(kind + data) & 0xFFFFFFFF)
rows = b"".join(b"\x00" + b"".join(bytes((x * 4, y * 4, 200)) for x in range(64)) for y in range(64))
png = b"\x89PNG\r\n\x1a\n" + chunk(b"IHDR", struct.pack(">IIBBBBB", 64, 64, 8, 2, 0, 0, 0)) + chunk(b"IDAT", zlib.compress(rows)) + chunk(b"IEND", b"")
open(sys.argv[1], "wb").write(png)
PY
size="$(stat -c %s "$WORK/avatar.png")"
upload="$(rpc tokuly.media.v1.MediaService/CreateUpload "{\"purpose\":\"ASSET_PURPOSE_AVATAR\",\"fileName\":\"avatar.png\",\"contentType\":\"image/png\",\"sizeBytes\":\"$size\"}" "$token")"
put_url="$(jq -r .putUrl <<<"$upload")"; upload_id="$(jq -r .uploadId <<<"$upload")"; asset_id="$(jq -r .assetId <<<"$upload")"
[ -n "$put_url" ] && [ "$put_url" != null ] || fail "CreateUpload returned no upload URL"
headers=(); while IFS=$'\t' read -r name value; do headers+=(-H "$name: $value"); done < <(jq -r '.putHeaders // {} | to_entries[] | "\(.key)\t\(.value)"' <<<"$upload")
curl -fsS -X PUT "${headers[@]}" --data-binary "@$WORK/avatar.png" "$put_url" >/dev/null || fail "the upload to object storage was refused ($put_url)"
rpc tokuly.media.v1.MediaService/CompleteUpload "{\"uploadId\":\"$upload_id\"}" "$token" >/dev/null
for _ in $(seq 1 60); do
  asset="$(rpc tokuly.media.v1.MediaService/GetAsset "{\"assetId\":\"$asset_id\"}" "$token")"
  status="$(jq -r .asset.status <<<"$asset")"
  [ "$status" = ASSET_STATUS_READY ] && break
  [ "$status" = ASSET_STATUS_FAILED ] && fail "the media role could not process the upload"
  sleep 2
done
[ "$status" = ASSET_STATUS_READY ] || fail "the upload was not processed within two minutes (status $status): are the containers media (processing) and models (screening) running?"
image_url="$(jq -r '.asset.image.url // .asset.url' <<<"$asset")"
case "$image_url" in "$ORIGIN"/media/*) ;; *) fail "the processed image is not served under $ORIGIN/media: $image_url" ;; esac
curl -fsS -o "$WORK/processed" "$image_url" || fail "the processed image could not be fetched: $image_url"
[ -s "$WORK/processed" ] || fail "the processed image is empty"
# A file that is gone is 404, whatever the store itself answers (infra/caddy/Caddyfile).
missing="$(curl -sS -o /dev/null -w '%{http_code}' "${image_url%/*}/not-there")"
[ "$missing" = 404 ] || fail "a file that is not there answers HTTP $missing under $ORIGIN/media, not 404"

step "Map tiles, fonts and icons"
curl -fsS -o "$WORK/tile" "$ORIGIN/tiles/world/0/0/0.mvt" && [ -s "$WORK/tile" ] || fail "the world tile 0/0/0 is missing"
# The tiles container fetches the fonts and icons only after it has made the world tiles
# (infra/tiles/entrypoint.sh), so they may not be there yet: wait for them, up to five minutes.
curl -fsS -o /dev/null --retry 60 --retry-delay 5 --retry-all-errors "$ORIGIN/map-assets/fonts/Noto%20Sans%20Regular/0-255.pbf" || fail "map fonts are not served"
curl -fsS -o /dev/null --retry 60 --retry-delay 5 --retry-all-errors "$ORIGIN/map-assets/sprites/v4/light.json" || fail "map icons are not served"

step "Realtime endpoints"
endpoints="$(rpc tokuly.realtime.v1.RealtimeService/GetEndpoints '{}' "$token")"
jq -e '(.webtransportUrl // "") | startswith("https://")' <<<"$endpoints" >/dev/null || fail "no WebTransport URL: $endpoints"
jq -e '(.webtransportCertHashes // []) | length > 0' <<<"$endpoints" >/dev/null || fail "no certificate hashes for WebTransport: $endpoints"
# The WebSocket fallback, at the address clients are told to use. curl cannot speak
# WebSocket: it holds the upgraded connection until its time limit, which is expected.
websocket_url="$(jq -r .websocketUrl <<<"$endpoints")"
upgrade="$(curl -sS -o /dev/null -w '%{http_code}' --max-time 5 -H 'Connection: Upgrade' -H 'Upgrade: websocket' -H 'Sec-WebSocket-Version: 13' -H 'Sec-WebSocket-Key: c21va2UtdGVzdC1rZXktMDE=' -H "Origin: $ORIGIN" "${websocket_url/#ws/http}" 2>/dev/null || true)"
[ "$upgrade" = 101 ] || fail "the WebSocket upgrade at $websocket_url answered HTTP $upgrade"

step "The domains wired last answer: quests, shorts, live, audio rooms, communities, API tokens"
jq -e '.progress.level.level >= 1' <<<"$(rpc tokuly.quest.v1.QuestService/GetProgress '{}' "$token")" >/dev/null || fail "quest progress has no level"
rpc tokuly.shorts.v1.ShortFeedService/GetForYouFeed '{}' "$token" >/dev/null
rpc tokuly.live.v1.LiveStreamService/ListLiveStreams '{}' "$token" >/dev/null
jq -e '.config.audioEnabled == true' <<<"$(rpc tokuly.spaces.v1.SpaceService/GetSpacesConfig '{}' "$token")" >/dev/null || fail "audio rooms are not connected to LiveKit"
rpc tokuly.community.v1.CommunityService/ListMyCommunities '{}' "$token" >/dev/null
# A personal access token reads what its scope covers, and nothing else.
pat="$(jq -r .secret <<<"$(rpc tokuly.dev.v1.TokenService/CreateToken '{"name":"smoke","scopes":["quest:read"]}' "$token")")"
case "$pat" in tkl_pat_*) ;; *) fail "CreateToken returned no personal access token" ;; esac
rpc tokuly.quest.v1.QuestService/GetProgress '{}' "$pat" >/dev/null
refused="$(curl -sS -o /dev/null -w '%{http_code}' -X POST "$ORIGIN/api/tokuly.spaces.v1.SpaceService/GetSpacesConfig" -H 'content-type: application/json' -H "authorization: Bearer $pat" -d '{}')"
[ "$refused" = 403 ] || fail "a token without spaces:read reached the spaces API (HTTP $refused)"
jq -e '.token_endpoint | endswith("/oauth/token")' <<<"$(curl -fsS "$ORIGIN/api/.well-known/oauth-authorization-server")" >/dev/null || fail "the OAuth metadata is not served"

step "What our own infrastructure calls is not reachable from outside"
# LiveKit and the media server call the API inside the stack; the edge must not pass these routes on.
for route in /api/spaces/livekit/webhook /api/hooks/live/auth /hooks/live/auth /api/hooks/anything; do
  for method in POST GET; do
    refused="$(curl -sS -o /dev/null -w '%{http_code}' -X "$method" "$ORIGIN$route" -H 'content-type: application/json' -d '{}')"
    case "$refused" in 403 | 404) ;; *) fail "the edge passed $method $route on (HTTP $refused)" ;; esac
  done
done

step "Live streams: the media server, its control API and its recordings"
# Nobody is on air: a viewer of a stream that does not exist is turned away (the media server
# asks the API's hook first; 401 is its answer to a refusal).
watch="$(curl -sSL -o /dev/null -w '%{http_code}' --max-time 30 "${LIVE_HLS_URL:-http://localhost:8888}/live/AAAAAAAAAAA/index.m3u8")"
case "$watch" in 401 | 404) ;; *) fail "the media server answered HTTP $watch for a stream that does not exist" ;; esac
# The control API is for the worker only and is not published.
if curl -sS -o /dev/null --max-time 3 "${LIVE_CONTROL_URL:-http://localhost:9997}/v3/paths/list" 2>/dev/null; then
  fail "the media server's control API (9997) is reachable from outside"
fi
# Run next to the stack itself (CI), look inside as well.
if docker compose ps --status running worker 2>/dev/null | grep -q worker; then
  # The worker deletes what the media server records, so both must own the volume.
  docker compose exec -T worker sh -c 'touch /recordings/.smoke && rm /recordings/.smoke' || fail "the worker cannot write to the recordings volume"
  # The API serves them to viewers who rewind, and changes nothing in them.
  docker compose exec -T api sh -c 'ls /recordings >/dev/null && ! touch /recordings/.smoke 2>/dev/null' || fail "the API cannot read the recordings volume, or can write to it"
  # `media` cuts clips and archives from them, and works on videos in the scratch space.
  if docker compose ps --status running media 2>/dev/null | grep -q media; then
    docker compose exec -T media sh -c 'touch /recordings/.smoke /scratch/.smoke && rm /recordings/.smoke /scratch/.smoke' || fail "the media container cannot write to the recordings or the scratch volume"
  fi
  # The API asks `models` for cut-outs and rankings, and `models` keeps its weights in a volume.
  if docker compose ps --status running models 2>/dev/null | grep -q models; then
    docker compose exec -T api tokuly healthcheck http://models:8084/healthz || fail "the API does not reach the models container"
    docker compose exec -T models sh -c 'touch /var/lib/tokuly/models/.smoke && rm /var/lib/tokuly/models/.smoke' || fail "the models container cannot write to its volume"
  fi
  # The worker reads the control API every few seconds. Each call is let in by the hook, so a
  # quiet log means both secrets are in place: the media server's for the hook, the worker's for the API.
  sleep 10
  if docker compose logs --no-color --since 10s worker | grep -q 'the media server cannot be reached'; then
    docker compose logs --no-color --tail 20 mediamtx; fail "the worker cannot use the media server's control API"
  fi
else
  echo "(not next to the Compose stack: skipping the checks inside the containers)"
fi

printf '\nAll checks passed.\n'
