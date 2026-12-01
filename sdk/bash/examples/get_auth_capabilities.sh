#!/usr/bin/env bash
#
# Minimal Tokuly bash SDK example.
#
#   TOKULY_BASE_URL="https://tokuly.example/api" \
#   TOKULY_ACCESS_TOKEN="..." \
#   bash sdk/bash/examples/get_auth_capabilities.sh

set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
# shellcheck source=../lib/tokuly.sh
source "$ROOT/lib/tokuly.sh"

TOKULY_BASE_URL="${TOKULY_BASE_URL:-http://localhost/api}"
TOKULY_ACCESS_TOKEN="${TOKULY_ACCESS_TOKEN:-}"

if tokuly_call_to response "tokuly.identity.v1.AuthService" "GetAuthCapabilities"; then
  printf '%s\n' "$response"
  if command -v jq >/dev/null 2>&1; then
    printf 'passkeys available: %s\n' "$(jq -r '.capabilities.passkeysAvailable // false' <<<"$response")"
  fi
else
  printf 'request failed (HTTP %s)\n' "$TOKULY_LAST_HTTP_STATUS" >&2
  if command -v jq >/dev/null 2>&1; then
    tokuly_last_error_json >&2
  else
    printf 'reason: %s\n' "$TOKULY_LAST_ERROR_REASON" >&2
    printf 'body: %s\n' "$TOKULY_LAST_ERROR_BODY" >&2
  fi
  exit 1
fi
