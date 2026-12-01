#!/usr/bin/env bash
#
# Tokuly SDK for bash — a small Connect RPC unary JSON client.
#
# Source this file, configure the globals below, then call tokuly_call or one
# of the convenience functions. Only curl is required; jq is optional and only
# enables request validation and structured error decoding.
#
#   source sdk/bash/lib/tokuly.sh
#   TOKULY_BASE_URL="https://tokuly.example/api"
#   TOKULY_ACCESS_TOKEN="$TOKEN"
#   tokuly_auth_get_capabilities
#
# See sdk/bash/README.md for the full documentation.

TOKULY_SDK_VERSION="0.1.0"

# Configuration. Assign these directly or use the tokuly_set_* helpers.
: "${TOKULY_BASE_URL:=http://localhost/api}"
: "${TOKULY_ACCESS_TOKEN:=}"
: "${TOKULY_TOKEN_PROVIDER:=}"
: "${TOKULY_TIMEOUT:=30}"
: "${TOKULY_CLIENT:=bash-sdk}"
: "${TOKULY_USER_AGENT:=tokuly-bash/$TOKULY_SDK_VERSION}"
: "${TOKULY_CURL:=curl}"
: "${TOKULY_DEBUG:=0}"

# Result of the most recent tokuly_call. On success, TOKULY_LAST_HTTP_STATUS
# and TOKULY_LAST_RESPONSE_BODY are set. On failure, the error fields preserve
# everything the server (or curl) reported.
TOKULY_LAST_HTTP_STATUS=""
TOKULY_LAST_RESPONSE_BODY=""
TOKULY_LAST_HEADERS=""
TOKULY_LAST_ERROR_KIND=""
TOKULY_LAST_ERROR_CODE=""
TOKULY_LAST_ERROR_MESSAGE=""
TOKULY_LAST_ERROR_DETAILS=""
TOKULY_LAST_ERROR_REASON=""
TOKULY_LAST_ERROR_BODY=""
TOKULY_LAST_CURL_EXIT=""

tokuly_set_base_url() {
  [[ $# -eq 1 ]] || { printf 'tokuly_set_base_url: expected one argument\n' >&2; return 2; }
  TOKULY_BASE_URL="${1%/}"
}

tokuly_set_access_token() {
  [[ $# -eq 1 ]] || { printf 'tokuly_set_access_token: expected one argument\n' >&2; return 2; }
  TOKULY_ACCESS_TOKEN="$1"
}

tokuly_set_token_provider() {
  [[ $# -eq 1 ]] || { printf 'tokuly_set_token_provider: expected one argument\n' >&2; return 2; }
  TOKULY_TOKEN_PROVIDER="$1"
}

tokuly_set_timeout() {
  [[ $# -eq 1 ]] || { printf 'tokuly_set_timeout: expected one argument\n' >&2; return 2; }
  [[ $1 =~ ^[0-9]+([.][0-9]+)?$ ]] || {
    printf 'tokuly_set_timeout: expected seconds, got %q\n' "$1" >&2
    return 2
  }
  TOKULY_TIMEOUT="$1"
}

tokuly_set_client() {
  [[ $# -eq 1 ]] || { printf 'tokuly_set_client: expected one argument\n' >&2; return 2; }
  TOKULY_CLIENT="$1"
}

# Calls an arbitrary unary Connect RPC.
#
#   tokuly_call <fully.qualified.Service> <Method> [request-json]
#
# The default request is "{}". The response body is written to stdout. The
# function returns 0 on a 2xx response, 1 on a transport/HTTP/decode error and
# 2 on invalid usage. Metadata is left in the TOKULY_LAST_* globals.
tokuly_call() {
  tokuly__reset_result
  if [[ $# -lt 2 || $# -gt 3 ]]; then
    tokuly__usage_error "usage: tokuly_call <service> <method> [request-json]"
    return 2
  fi

  local service="$1"
  local method="$2"
  local request="{}"
  [[ $# -eq 3 ]] && request="$3"

  if [[ ! $service =~ ^[A-Za-z0-9_]+([.][A-Za-z0-9_]+)+$ ]]; then
    tokuly__usage_error "invalid service name: $service"
    return 2
  fi
  if [[ ! $method =~ ^[A-Za-z0-9_]+$ ]]; then
    tokuly__usage_error "invalid method name: $method"
    return 2
  fi

  if [[ -z $TOKULY_BASE_URL ]]; then
    tokuly__usage_error "TOKULY_BASE_URL is empty"
    return 2
  fi
  if [[ ! $TOKULY_TIMEOUT =~ ^[0-9]+([.][0-9]+)?$ ]]; then
    tokuly__usage_error "TOKULY_TIMEOUT must be seconds, got: $TOKULY_TIMEOUT"
    return 2
  fi

  # Without jq we send the caller's JSON as-is; with jq we can catch mistakes
  # before they become an opaque server error.
  if command -v jq >/dev/null 2>&1; then
    if ! jq -e 'type == "object"' >/dev/null 2>&1 <<<"$request"; then
      tokuly__set_error "invalid-request" "request must be a JSON object"
      return 2
    fi
  fi

  local token=""
  if [[ -n $TOKULY_ACCESS_TOKEN ]]; then
    token="$TOKULY_ACCESS_TOKEN"
  elif [[ -n $TOKULY_TOKEN_PROVIDER ]]; then
    if ! token="$(tokuly__run_token_provider)"; then
      tokuly__usage_error "token provider failed: $TOKULY_TOKEN_PROVIDER"
      return 2
    fi
    token="$(tokuly__trim "$token")"
    if [[ -z $token ]]; then
      tokuly__usage_error "token provider returned an empty token"
      return 2
    fi
  fi

  local url="${TOKULY_BASE_URL%/}/$service/$method"
  local tmp_dir
  tmp_dir="$(mktemp -d "${TMPDIR:-/tmp}/tokuly-bash.XXXXXX")" || {
    tokuly__usage_error "could not create a temporary directory"
    return 2
  }
  local headers_file="$tmp_dir/headers"
  local body_file="$tmp_dir/body"
  local stderr_file="$tmp_dir/stderr"

  local -a curl_args=(
    --silent
    --show-error
    --max-time "$TOKULY_TIMEOUT"
    --request POST
    --url "$url"
    --header "content-type: application/json"
    --header "accept: application/json"
    --header "connect-protocol-version: 1"
    --data-binary "$request"
    --dump-header "$headers_file"
    --output "$body_file"
    --write-out "%{http_code}"
  )
  [[ -n $token ]] && curl_args+=(--header "Authorization: Bearer $token")
  [[ -n $TOKULY_CLIENT ]] && curl_args+=(--header "x-tokuly-client: $TOKULY_CLIENT")
  [[ -n $TOKULY_USER_AGENT ]] && curl_args+=(--header "user-agent: $TOKULY_USER_AGENT")

  if [[ $TOKULY_DEBUG == 1 ]]; then
    printf 'tokuly: POST %s\n' "$url" >&2
  fi

  local status curl_exit
  status="$("$TOKULY_CURL" "${curl_args[@]}" 2>"$stderr_file")" && curl_exit=0 || curl_exit=$?
  TOKULY_LAST_CURL_EXIT="$curl_exit"
  TOKULY_LAST_HTTP_STATUS="${status:-000}"

  if [[ -f $headers_file ]]; then
    TOKULY_LAST_HEADERS="$(cat "$headers_file")"
  fi
  local body=""
  if [[ -f $body_file ]]; then
    body="$(cat "$body_file")"
  fi
  TOKULY_LAST_RESPONSE_BODY="$body"
  TOKULY_LAST_ERROR_REASON="$(tokuly__header_value "$headers_file" "x-tokuly-error")"

  local stderr_text=""
  if [[ -f $stderr_file ]]; then
    stderr_text="$(cat "$stderr_file")"
  fi
  rm -rf "$tmp_dir"

  if (( curl_exit != 0 )); then
    TOKULY_LAST_ERROR_KIND="transport"
    TOKULY_LAST_ERROR_MESSAGE="${stderr_text:-curl exited with status $curl_exit}"
    TOKULY_LAST_ERROR_BODY="$body"
    [[ -n $body ]] && printf '%s' "$body"
    return 1
  fi

  if [[ $TOKULY_LAST_HTTP_STATUS =~ ^2[0-9][0-9]$ ]]; then
    if [[ -n $body ]] && command -v jq >/dev/null 2>&1 && ! jq empty >/dev/null 2>&1 <<<"$body"; then
      tokuly__set_error "decode" "response was not valid JSON"
      TOKULY_LAST_HTTP_STATUS="${status:-000}"
      TOKULY_LAST_ERROR_BODY="$body"
      printf '%s' "$body"
      return 1
    fi
    [[ -n $body ]] && printf '%s' "$body"
    return 0
  fi

  TOKULY_LAST_ERROR_KIND="http"
  TOKULY_LAST_ERROR_BODY="$body"
  tokuly__parse_error_body "$body"
  [[ -z $TOKULY_LAST_ERROR_MESSAGE ]] && TOKULY_LAST_ERROR_MESSAGE="${stderr_text:-HTTP $TOKULY_LAST_HTTP_STATUS}"
  [[ -n $body ]] && printf '%s' "$body"
  return 1
}

# Like tokuly_call, but stores the body in the named variable instead of
# writing it to stdout. Because this does not use command substitution, the
# TOKULY_LAST_* globals remain visible in the caller's shell.
#
#   tokuly_call_to response <service> <method> [request-json]
tokuly_call_to() {
  tokuly__reset_result
  if [[ $# -lt 3 || $# -gt 4 ]]; then
    tokuly__usage_error "usage: tokuly_call_to <variable> <service> <method> [request-json]"
    return 2
  fi

  local target="$1"
  shift
  if [[ ! $target =~ ^[A-Za-z_][A-Za-z0-9_]*$ ]]; then
    tokuly__usage_error "invalid output variable name: $target"
    return 2
  fi

  local out_file rc=0
  if ! out_file="$(mktemp "${TMPDIR:-/tmp}/tokuly-bash-out.XXXXXX")"; then
    tokuly__usage_error "could not create a temporary file"
    return 2
  fi
  tokuly_call "$@" >"$out_file" || rc=$?
  printf -v "$target" '%s' "$(cat "$out_file")"
  rm -f "$out_file"
  return "$rc"
}

# Convenience wrappers for the two smallest, most useful unary RPCs.

# tokuly.identity.v1.AuthService/GetAuthCapabilities
tokuly_auth_get_capabilities() {
  tokuly_call "tokuly.identity.v1.AuthService" "GetAuthCapabilities" "{}"
}

# tokuly.identity.v1.AuthService/CheckHandle
tokuly_auth_check_handle() {
  if [[ $# -ne 1 || -z $1 ]]; then
    tokuly__usage_error "usage: tokuly_auth_check_handle <handle>"
    return 2
  fi

  local request
  if command -v jq >/dev/null 2>&1; then
    if ! request="$(jq -cn --arg handle "$1" '{handle: $handle}')"; then
      tokuly__usage_error "could not encode the request JSON"
      return 2
    fi
  else
    request="{\"handle\":\"$(tokuly__json_escape "$1")\"}"
  fi
  tokuly_call "tokuly.identity.v1.AuthService" "CheckHandle" "$request"
}

# Prints the last error as a JSON object. Useful in scripts that log failures.
tokuly_last_error_json() {
  local details="${TOKULY_LAST_ERROR_DETAILS:-}"
  local details_json="null"
  if [[ -n $details ]] && command -v jq >/dev/null 2>&1 && jq empty >/dev/null 2>&1 <<<"$details"; then
    details_json="$details"
  fi

  if command -v jq >/dev/null 2>&1; then
    jq -cn \
      --arg kind "$TOKULY_LAST_ERROR_KIND" \
      --arg httpStatus "$TOKULY_LAST_HTTP_STATUS" \
      --arg curlExit "$TOKULY_LAST_CURL_EXIT" \
      --arg code "$TOKULY_LAST_ERROR_CODE" \
      --arg message "$TOKULY_LAST_ERROR_MESSAGE" \
      --arg reason "$TOKULY_LAST_ERROR_REASON" \
      --arg body "$TOKULY_LAST_ERROR_BODY" \
      --argjson details "$details_json" \
      '{
        kind: $kind,
        httpStatus: $httpStatus,
        curlExit: $curlExit,
        code: $code,
        message: $message,
        reason: $reason,
        details: $details,
        body: $body
      }'
  else
    printf '{"kind":"%s","httpStatus":"%s","curlExit":"%s","code":"%s","message":"%s","reason":"%s","details":null,"body":"%s"}\n' \
      "$(tokuly__json_escape "$TOKULY_LAST_ERROR_KIND")" \
      "$(tokuly__json_escape "$TOKULY_LAST_HTTP_STATUS")" \
      "$(tokuly__json_escape "$TOKULY_LAST_CURL_EXIT")" \
      "$(tokuly__json_escape "$TOKULY_LAST_ERROR_CODE")" \
      "$(tokuly__json_escape "$TOKULY_LAST_ERROR_MESSAGE")" \
      "$(tokuly__json_escape "$TOKULY_LAST_ERROR_REASON")" \
      "$(tokuly__json_escape "$TOKULY_LAST_ERROR_BODY")"
  fi
}

# ── internal helpers ────────────────────────────────────────────────────────

tokuly__reset_result() {
  TOKULY_LAST_HTTP_STATUS=""
  TOKULY_LAST_RESPONSE_BODY=""
  TOKULY_LAST_HEADERS=""
  TOKULY_LAST_ERROR_KIND=""
  TOKULY_LAST_ERROR_CODE=""
  TOKULY_LAST_ERROR_MESSAGE=""
  TOKULY_LAST_ERROR_DETAILS=""
  TOKULY_LAST_ERROR_REASON=""
  TOKULY_LAST_ERROR_BODY=""
  TOKULY_LAST_CURL_EXIT=""
}

tokuly__set_error() {
  TOKULY_LAST_ERROR_KIND="$1"
  TOKULY_LAST_ERROR_MESSAGE="$2"
}

tokuly__usage_error() {
  TOKULY_LAST_ERROR_KIND="usage"
  TOKULY_LAST_ERROR_MESSAGE="$1"
  printf 'tokuly: %s\n' "$1" >&2
}

tokuly__run_token_provider() {
  if declare -F "$TOKULY_TOKEN_PROVIDER" >/dev/null 2>&1; then
    "$TOKULY_TOKEN_PROVIDER"
  else
    eval "$TOKULY_TOKEN_PROVIDER"
  fi
}

tokuly__trim() {
  local value="$1"
  value="${value#"${value%%[![:space:]]*}"}"
  value="${value%"${value##*[![:space:]]}"}"
  printf '%s' "$value"
}

tokuly__header_value() {
  local file="$1"
  local wanted="${2,,}"
  local line name value last=""
  [[ -f $file ]] || return 0

  while IFS= read -r line || [[ -n $line ]]; do
    line="${line%$'\r'}"
    [[ -z $line || $line != *:* ]] && continue
    name="${line%%:*}"
    value="${line#*:}"
    name="${name,,}"
    value="${value#"${value%%[![:space:]]*}"}"
    if [[ $name == "$wanted" ]]; then
      last="$value"
    fi
  done <"$file"

  [[ -n $last ]] && printf '%s' "$last"
  return 0
}

tokuly__parse_error_body() {
  local body="$1"
  TOKULY_LAST_ERROR_CODE=""
  TOKULY_LAST_ERROR_MESSAGE=""
  TOKULY_LAST_ERROR_DETAILS=""

  [[ -n $body ]] || return 0
  command -v jq >/dev/null 2>&1 || return 0

  local code message details
  code="$(jq -r 'if type == "object" then (.code // empty) else empty end' <<<"$body" 2>/dev/null)" || code=""
  message="$(jq -r 'if type == "object" then (.message // empty) else empty end' <<<"$body" 2>/dev/null)" || message=""
  details="$(jq -c 'if type == "object" then (.details // empty) else empty end' <<<"$body" 2>/dev/null)" || details=""

  TOKULY_LAST_ERROR_CODE="${code:-}"
  TOKULY_LAST_ERROR_MESSAGE="${message:-}"
  TOKULY_LAST_ERROR_DETAILS="${details:-}"
}

tokuly__json_escape() {
  local value="$1"
  value="${value//\\/\\\\}"
  value="${value//\"/\\\"}"
  value="${value//$'\b'/\\b}"
  value="${value//$'\f'/\\f}"
  value="${value//$'\n'/\\n}"
  value="${value//$'\r'/\\r}"
  value="${value//$'\t'/\\t}"
  printf '%s' "$value"
}
