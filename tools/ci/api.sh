# Calls to a running stack's API, for the scripts beside it (smoke.sh, flow-world.sh): sourced, with
# ORIGIN (the stack's edge) and WORK (a folder of the script's own) set. Needs curl and jq.
# shellcheck shell=bash

fail() { printf 'FAILED: %s\n' "$*" >&2; exit 1; }

# rpc <Service/Method> <json body> [<access token>] → response JSON on stdout
rpc() {
  local procedure="$1" body="$2" token="${3:-}" status
  status="$(curl -sS -o "$WORK/response.json" -w '%{http_code}' -X POST "$ORIGIN/api/$procedure" -H 'content-type: application/json' ${token:+-H "authorization: Bearer $token"} -d "$body")"
  [ "$status" = 200 ] || fail "$procedure answered HTTP $status: $(head -c 400 "$WORK/response.json")"
  cat "$WORK/response.json"
}

# upload <file> <content type> <purpose> <access token> → the asset's ID, uploaded the way a browser does
# (what is made of it goes on at the server).
upload() {
  local file="$1" type="$2" purpose="$3" token="$4" answer put_url name value headers=()
  answer="$(rpc tokuly.media.v1.MediaService/CreateUpload "{\"purpose\":\"$purpose\",\"fileName\":\"${file##*/}\",\"contentType\":\"$type\",\"sizeBytes\":\"$(($(wc -c <"$file")))\"}" "$token")" || exit 1
  put_url="$(jq -r .putUrl <<<"$answer")"
  [ -n "$put_url" ] && [ "$put_url" != null ] || fail "CreateUpload returned no upload URL"
  while IFS=$'\t' read -r name value; do headers+=(-H "$name: $value"); done < <(jq -r '.putHeaders // {} | to_entries[] | "\(.key)\t\(.value)"' <<<"$answer")
  curl -fsS -X PUT ${headers[@]+"${headers[@]}"} --data-binary "@$file" "$put_url" >/dev/null || fail "the upload to object storage was refused ($put_url)"
  rpc tokuly.media.v1.MediaService/CompleteUpload "{\"uploadId\":\"$(jq -r .uploadId <<<"$answer")\"}" "$token" >/dev/null || exit 1
  jq -r .assetId <<<"$answer"
}
