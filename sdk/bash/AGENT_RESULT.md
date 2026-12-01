# AGENT_RESULT — Tokuly Bash SDK (issue #1280, Tier 3)

## What was built

Bash client for the whole Tokuly API surface over Connect JSON,
using only `bash`/`curl`/`jq` (+ stdlib-only `python3` for streaming).
No `.proto` parsing: the method catalog is generated from the
compiler-derived `sdk/catalog/rpcs.json`.

Files (all under `sdk/bash/`, nothing else touched):

- `lib/tokuly.sh` — `tokuly_call` (unary), `tokuly_call_stream`
  (server-streaming, incremental, never buffers to end), catalog helpers
  (`tokuly_list_services`, `tokuly_list_methods`, `tokuly_method_info`,
  `tokuly_method_path`), `tokuly_init`, error preservation
  (`TOKULY_LAST_STATUS/CODE/MESSAGE/REASON/RAW_BODY/RESPONSE_HEADERS`,
  `x-tokuly-error`, details, raw non-JSON bodies).
- `lib/tokuly-stream-decode.py` — incremental Connect envelope decoder
  (data flags `0x00` → one compact JSON line, flushed per frame; end frame
  `0x02` → exit 0 clean / exit 30 on trailer error). Stdlib only.
- `bin/tokuly` — CLI (`Service/Method` or `Service Method`, body literal /
  `@file` / `-`, `--stream`, `--on-message`, `--output`, `--list-services`,
  `--list-methods`, `--describe`, `--allow-unknown`).
- `generated/services.sh` — generated, committed: 123 services / 1154 RPCs
  (1150 unary + 4 server-streaming) with path/kind/request/response per RPC.
- `tools/generate.py` — reproducible generator (`python3 sdk/bash/tools/generate.py`).
- `examples/minimal.sh`, `examples/streaming.sh` — minimal unary + streaming examples.
- `tests/mock-server.py` — stdlib-only mock serving `sdk/contract/cases.json`
  vectors (unary/Connect-error/non-JSON-gateway/Connect-framed streaming).
- `tests/contract-test.sh` — 46-assertion suite, no credentials needed.
- `README.md` (Japanese), `README.en.md` (English), `VERSION` (0.1.0).

## Exact commands run

```bash
python3 sdk/bash/tools/generate.py
# wrote sdk/bash/generated/services.sh (123 services, 1154 methods: 1150 unary, 4 streaming)

bash sdk/bash/tests/contract-test.sh
# 46 passed, 0 failed

# examples (against local mock on $BASE):
TOKULY_BASE_URL=$BASE TOKULY_TOKEN=contract-token bash sdk/bash/examples/minimal.sh
TOKULY_BASE_URL=$BASE TOKULY_TOKEN=contract-token bash sdk/bash/examples/streaming.sh
```

## Pass/fail status

- `tests/contract-test.sh`: **46 passed, 0 failed**.
- Covers: empty unary, bearer token, `Content-Type` /
  `Connect-Protocol-Version: 1`, request path, lowerCamelCase passthrough,
  nested message, enum, repeated, int64-as-string, bytes-base64, Timestamp
  (RFC 3339 incl. non-ASCII body), oneof, Connect error
  (exit 20; HTTP 429 / `resource_exhausted` / message / `details[0].value` /
  `x-tokuly-error: RATE_LIMITED`), non-JSON gateway error (exit 21; HTTP 502 /
  raw `bad gateway`), streaming success (2 incremental messages + end frame,
  `application/connect+json`), streaming end-frame error (exit 30;
  `permission_denied`), per-message callback, client-side unknown-method
  rejection (exit 2), catalog counts, CLI smoke (unary/stream/list).
- Manual edge checks: invalid-JSON body → exit 2; unknown method without
  hatch → exit 2; `TOKULY_ALLOW_UNKNOWN=1` → passes through to server 404 as
  Connect error exit 20; unset token → no `Authorization` header sent.

## Coverage

- Descriptor SHA-256 `fe531241…cd7289` (matches `sdk/catalog/rpcs.json`):
  **123/123 services, 1154/1154 RPCs** addressable via `tokuly_call` /
  `tokuly_call_stream` / `bin/tokuly`, validated against the generated catalog.
- 4/4 server-streaming RPCs flow through the incremental envelope decoder
  (no buffer-until-end implementation anywhere).

## Limitations (Tier 3, documented in README)

1. No statically generated message types — bash has no protobuf runtime;
   bodies are protoJSON (lowerCamelCase, int64 string, bytes base64).
   The SDK does not call itself a typed SDK.
2. Connect binary (proto wire format) unsupported — no suitable bash runtime.
3. No client/bidi streaming in current protos; such methods are rejected by
   catalog validation until the catalog is regenerated (escape hatch:
   `TOKULY_ALLOW_UNKNOWN=1` / `--allow-unknown`).
4. Static bearer token only; no in-SDK refresh rotation.
5. Timeout via `TOKULY_TIMEOUT` (curl `--max-time`); mid-stream cancellation
   is `kill` / pipe teardown.
6. `TOKULY_LAST_*` shell variables do not propagate out of `$(...)`
   command substitution (subshell); use redirect form when needed.
7. Requires `bash >= 4`, `curl`, `jq`; streaming additionally needs `python3`
   (stdlib only).

## Isolation

Wrote only inside `sdk/bash/` (+ this file). No commits, no pushes, no PR.
Other `sdk/*` directories, root files, `.github`, lockfiles untouched
(untracked sibling dirs in `git status` belong to other agents).
