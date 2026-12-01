#!/usr/bin/env bash
#
# Plain-bash tests for the Tokuly bash SDK. They use a fake curl executable, so
# no network access (not even loopback) is needed. jq is optional; assertions
# that need structured error decoding are skipped when it is absent.
#
#   bash sdk/bash/tests/run.sh

set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
# shellcheck source=../lib/tokuly.sh
source "$ROOT/lib/tokuly.sh"

TMP_DIR="$(mktemp -d "${TMPDIR:-/tmp}/tokuly-bash-tests.XXXXXX")"
trap 'rm -rf "$TMP_DIR"' EXIT

PASS=0
FAIL=0
SKIP=0

pass() {
  PASS=$((PASS + 1))
  printf 'ok   - %s\n' "$1"
}

fail() {
  FAIL=$((FAIL + 1))
  printf 'FAIL - %s\n' "$1"
  if [[ $# -gt 1 ]]; then
    printf '       %s\n' "$2"
  fi
}

skip() {
  SKIP=$((SKIP + 1))
  printf 'skip - %s\n' "$1"
}

assert_eq() {
  local name="$1" expected="$2" actual="$3"
  if [[ $expected == "$actual" ]]; then
    pass "$name"
  else
    fail "$name" "expected [$expected], got [$actual]"
  fi
}

assert_contains() {
  local name="$1" haystack="$2" needle="$3"
  if [[ $haystack == *"$needle"* ]]; then
    pass "$name"
  else
    fail "$name" "missing [$needle] in [$haystack]"
  fi
}

assert_not_contains() {
  local name="$1" haystack="$2" needle="$3"
  if [[ $haystack != *"$needle"* ]]; then
    pass "$name"
  else
    fail "$name" "unexpected [$needle] in [$haystack]"
  fi
}

# A fake curl that records the request and writes a canned response. It accepts
# the same flags the library uses, so tests also check the argument shape.
FAKE_CURL="$TMP_DIR/fake-curl"
cat >"$FAKE_CURL" <<'FAKE'
#!/usr/bin/env bash
set -euo pipefail

url=""
body=""
headers_file=""
body_file=""
method="GET"
headers=()

while [[ $# -gt 0 ]]; do
  case "$1" in
    --url) url="$2"; shift 2 ;;
    --data-binary) body="$2"; shift 2 ;;
    --dump-header) headers_file="$2"; shift 2 ;;
    --output) body_file="$2"; shift 2 ;;
    --write-out) shift 2 ;;
    --header) headers+=("$2"); shift 2 ;;
    --request) method="$2"; shift 2 ;;
    --max-time|--connect-timeout) shift 2 ;;
    --silent|--show-error) shift ;;
    *) shift ;;
  esac
done

: "${FAKE_CURL_LOG:?FAKE_CURL_LOG must be set}"

{
  printf 'METHOD %s\n' "$method"
  printf 'URL %s\n' "$url"
  if ((${#headers[@]} > 0)); then
    for header in "${headers[@]}"; do
      printf 'HEADER %s\n' "$header"
    done
  fi
  printf 'BODY %s\n' "$body"
} >"$FAKE_CURL_LOG"

[[ -n $headers_file ]] && printf '%s' "${FAKE_CURL_HEADERS:-}" >"$headers_file"
[[ -n $body_file ]] && printf '%s' "${FAKE_CURL_BODY:-}" >"$body_file"

if [[ "${FAKE_CURL_EXIT:-0}" != 0 ]]; then
  printf 'fake curl: could not connect\n' >&2
  exit "${FAKE_CURL_EXIT}"
fi

printf '%s' "${FAKE_CURL_STATUS:-200}"
FAKE
chmod +x "$FAKE_CURL"

export FAKE_CURL_LOG="$TMP_DIR/request.log"

reset_config() {
  TOKULY_BASE_URL="http://api.test/api"
  TOKULY_ACCESS_TOKEN="test-token"
  TOKULY_TOKEN_PROVIDER=""
  TOKULY_TIMEOUT="5"
  TOKULY_CLIENT="web"
  TOKULY_USER_AGENT="tokuly-bash-tests"
  TOKULY_CURL="$FAKE_CURL"
  TOKULY_DEBUG="0"
  rm -f "$FAKE_CURL_LOG"
  export FAKE_CURL_STATUS=200
  export FAKE_CURL_BODY='{"capabilities":{"passkeysAvailable":true}}'
  export FAKE_CURL_HEADERS=$'HTTP/1.1 200 OK\r\ncontent-type: application/json\r\n\r\n'
  export FAKE_CURL_EXIT=0
}

log() {
  [[ -f $FAKE_CURL_LOG ]] && cat "$FAKE_CURL_LOG" || true
}

# ── success: path, headers, bearer token, body, decoding ───────────────────

reset_config
if tokuly_auth_get_capabilities >"$TMP_DIR/out" 2>/dev/null; then rc=0; else rc=$?; fi
output="$(cat "$TMP_DIR/out")"

assert_eq "GetAuthCapabilities succeeds" "0" "$rc"
assert_eq "GetAuthCapabilities returns the JSON body" '{"capabilities":{"passkeysAvailable":true}}' "$output"
assert_eq "HTTP status is preserved" "200" "$TOKULY_LAST_HTTP_STATUS"

request_log="$(log)"
assert_contains "uses POST" "$request_log" "METHOD POST"
assert_contains "uses the fully-qualified service path" "$request_log" \
  "URL http://api.test/api/tokuly.identity.v1.AuthService/GetAuthCapabilities"
assert_contains "sends content-type application/json" "$request_log" \
  "HEADER content-type: application/json"
assert_contains "sends connect-protocol-version 1" "$request_log" \
  "HEADER connect-protocol-version: 1"
assert_contains "sends the bearer token" "$request_log" \
  "HEADER Authorization: Bearer test-token"
assert_contains "sends the configured client header" "$request_log" \
  "HEADER x-tokuly-client: web"
assert_contains "sends the default empty request object" "$request_log" "BODY {}"

# ── low-level call: custom JSON body and path ──────────────────────────────

reset_config
if tokuly_call "tokuly.identity.v1.AuthService" "CheckHandle" '{"handle":"alice"}' >"$TMP_DIR/out" 2>/dev/null; then rc=0; else rc=$?; fi
output="$(cat "$TMP_DIR/out")"
assert_eq "low-level call succeeds" "0" "$rc"
assert_contains "low-level call uses the given method" "$(log)" \
  "URL http://api.test/api/tokuly.identity.v1.AuthService/CheckHandle"
assert_contains "low-level call sends the given JSON" "$(log)" 'BODY {"handle":"alice"}'

# ── call_to keeps globals in the caller's shell ────────────────────────────

reset_config
if tokuly_call_to response "tokuly.identity.v1.AuthService" "GetAuthCapabilities" >/dev/null 2>&1; then rc=0; else rc=$?; fi
assert_eq "call_to succeeds" "0" "$rc"
assert_eq "call_to returns the body in the variable" '{"capabilities":{"passkeysAvailable":true}}' "$response"
assert_eq "call_to leaves the HTTP status visible" "200" "$TOKULY_LAST_HTTP_STATUS"

# ── convenience method encodes lowerCamelCase JSON ─────────────────────────

reset_config
if tokuly_auth_check_handle 'a"b\c' >"$TMP_DIR/out" 2>/dev/null; then rc=0; else rc=$?; fi
output="$(cat "$TMP_DIR/out")"
assert_eq "CheckHandle succeeds" "0" "$rc"
assert_contains "CheckHandle sends protoJSON field naming" "$(log)" 'BODY {"handle":"a\"b\\c"}'

# ── structured Connect error preservation ──────────────────────────────────

reset_config
export FAKE_CURL_STATUS=401
export FAKE_CURL_HEADERS=$'HTTP/1.1 401 Unauthorized\r\ncontent-type: application/json\r\nX-Tokuly-Error: TOKEN_INVALID\r\n\r\n'
export FAKE_CURL_BODY='{"code":"unauthenticated","message":"token expired","details":[{"reason":"BAD_TOKEN"}]}'

if tokuly_auth_get_capabilities >"$TMP_DIR/out" 2>/dev/null; then rc=0; else rc=$?; fi
output="$(cat "$TMP_DIR/out")"
assert_eq "HTTP errors return nonzero" "1" "$rc"
assert_eq "error body is preserved on stdout" "$FAKE_CURL_BODY" "$output"
assert_eq "error HTTP status is preserved" "401" "$TOKULY_LAST_HTTP_STATUS"
assert_eq "x-tokuly-error is preserved (case-insensitive)" "TOKEN_INVALID" "$TOKULY_LAST_ERROR_REASON"
assert_eq "error kind is http" "http" "$TOKULY_LAST_ERROR_KIND"
assert_eq "raw error body is preserved" "$FAKE_CURL_BODY" "$TOKULY_LAST_ERROR_BODY"

if command -v jq >/dev/null 2>&1; then
  assert_eq "Connect error code is preserved" "unauthenticated" "$TOKULY_LAST_ERROR_CODE"
  assert_eq "Connect error message is preserved" "token expired" "$TOKULY_LAST_ERROR_MESSAGE"
  assert_eq "Connect error details are preserved" '[{"reason":"BAD_TOKEN"}]' "$TOKULY_LAST_ERROR_DETAILS"
  error_json="$(tokuly_last_error_json)"
  assert_eq "last error JSON exposes the reason" "TOKEN_INVALID" \
    "$(jq -r '.reason' <<<"$error_json")"
else
  skip "Connect code/message/details need jq"
  skip "tokuly_last_error_json needs jq"
fi

# ── token provider ──────────────────────────────────────────────────────────

reset_config
TOKULY_ACCESS_TOKEN=""
TOKULY_TOKEN_PROVIDER='printf %s provider-token'
if tokuly_auth_get_capabilities >/dev/null; then rc=0; else rc=$?; fi
assert_eq "token provider call succeeds" "0" "$rc"
assert_contains "token provider value is used" "$(log)" \
  "HEADER Authorization: Bearer provider-token"

# ── no token: no Authorization header ──────────────────────────────────────

reset_config
TOKULY_ACCESS_TOKEN=""
TOKULY_TOKEN_PROVIDER=""
if tokuly_auth_get_capabilities >/dev/null; then rc=0; else rc=$?; fi
assert_eq "anonymous call succeeds" "0" "$rc"
assert_not_contains "anonymous call sends no Authorization header" "$(log)" "HEADER Authorization:"

# ── transport failure ───────────────────────────────────────────────────────

reset_config
export FAKE_CURL_EXIT=7
export FAKE_CURL_STATUS=000
export FAKE_CURL_BODY=""
export FAKE_CURL_HEADERS=""
if tokuly_auth_get_capabilities >"$TMP_DIR/transport.out" 2>/dev/null; then rc=0; else rc=$?; fi
assert_eq "transport failure returns nonzero" "1" "$rc"
assert_eq "transport failure kind is transport" "transport" "$TOKULY_LAST_ERROR_KIND"
assert_eq "curl exit status is preserved" "7" "$TOKULY_LAST_CURL_EXIT"
assert_contains "transport message includes curl stderr" "$TOKULY_LAST_ERROR_MESSAGE" "could not connect"

# ── invalid request (jq available) ──────────────────────────────────────────

reset_config
if command -v jq >/dev/null 2>&1; then
  if tokuly_call "tokuly.identity.v1.AuthService" "CheckHandle" 'not-json' >/dev/null 2>&1; then rc=0; else rc=$?; fi
  assert_eq "invalid JSON is rejected before the request" "2" "$rc"
  assert_eq "invalid request kind is reported" "invalid-request" "$TOKULY_LAST_ERROR_KIND"
  assert_eq "invalid request never reaches curl" "0" "$([[ -f $FAKE_CURL_LOG ]] && wc -l <"$FAKE_CURL_LOG" | tr -d ' ' || printf '0')"
else
  skip "invalid JSON validation needs jq"
fi

# ── invalid usage ───────────────────────────────────────────────────────────

reset_config
if tokuly_call "not a service" "Method" '{}' >/dev/null 2>&1; then rc=0; else rc=$?; fi
assert_eq "invalid service name returns usage error" "2" "$rc"
if tokuly_call "tokuly.identity.v1.AuthService" >/dev/null 2>&1; then rc=0; else rc=$?; fi
assert_eq "missing method returns usage error" "2" "$rc"

printf '\n%d passed, %d failed, %d skipped\n' "$PASS" "$FAIL" "$SKIP"
[[ $FAIL -eq 0 ]]
