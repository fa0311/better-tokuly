# AGENT_RESULT — Tokuly zsh SDK (issue #1281, Tier 3)

## Scope kept

All work is inside `sdk/zsh/`. No root files, shared SDK files, other
language directories, `.github`, lockfiles, or git metadata were touched.
No commits, pushes, or PRs were made.

## What was built

```
sdk/zsh/
  README.md                  Japanese + English docs (install/build/test/example/support-tier)
  lib/tokuly.zsh             core client: tokuly::call / tokuly::call_stream /
                             tokuly::configure / tokuly::services / tokuly::methods /
                             error globals (TOKULY_LAST_*), ~450 lines, hand-written
  lib/tokuly_frames.py       Connect envelope codec (0x00 data / 0x02 end), stdlib only
  generated/services.zsh     generated: 1154 wrappers + TOKULY_RPC_KIND/PATH/REQUEST/RESPONSE
                             + TOKULY_SERVICES (123), descriptor sha recorded
  tools/generate.py          reproducible generator from sdk/catalog/rpcs.json (+ --check)
  examples/quickstart.zsh    unary + wrapper + error-introspection + discovery demo
  examples/streaming.zsh     streaming demo incl. --each per-message callback
  tests/mock_server.py       stdlib mock replaying sdk/contract/cases.json (10 cases),
                             incl. envelope-encoded streams and the non-JSON gateway case
  tests/contract_test.zsh    wire assertions vs the mock (no real credentials)
  tests/smoke_test.zsh       syntax, coverage counts, wrapper existence, codec round-trip
```

- Source of truth: `sdk/catalog/rpcs.json` (+ `sdk/contract/cases.json` for
  tests). No `.proto` text parsing. `sdk/ir/api.json` summary cross-checked
  (123 services / 1154 RPCs / 1150 unary + 4 server-streaming).
- Full API surface: 1154/1154 RPC wrappers generated (1150 unary via
  `tokuly::call`, 4 server-streaming via `tokuly::call_stream`).
- Transport: `POST {baseUrl}/{Service}/{Method}` with
  `content-type: application/json` (+ `connect-protocol-version: 1`,
  `authorization: Bearer`, `user-agent`/`x-tokuly-client`); streaming uses
  `application/connect+json` and incremental envelope decode
  (`curl | python3 decode`, one compact JSON line per message, `--each`
  callback, end-frame error propagation).
- Errors preserved: HTTP status, Connect `code`/`message`/`details`,
  `x-tokuly-error` reason, raw body for non-JSON errors (exit 10 unary /
  11 stream-end / 1 transport).

## Exact commands run (from repo root unless noted) — all PASS

```
python3 sdk/zsh/tools/generate.py
  -> wrote sdk/zsh/generated/services.zsh (1154 wrappers, 123 services)

cd sdk/zsh
zsh tests/smoke_test.zsh
  -> smoke: 17 passed, 0 failed
     (syntax x6, catalog counts, 1154 wrappers defined, services/methods,
      envelope round-trip + end-error, generate --check clean)

zsh tests/contract_test.zsh
  -> contract: 39 passed, 0 failed
     (covers all 10 cases.json vectors: empty unary, bearer+Connect headers,
      lowerCamelCase passthrough, nested/enum/repeated/int64-string/base64-
      bytes/Timestamp/oneof, Connect error fields+reason, non-JSON gateway
      error, streaming data+end frames, streaming end-frame error,
      generated wrappers, unknown-RPC and invalid-JSON guards)

TOKULY_BASE_URL=http://127.0.0.1:18087 TOKULY_TOKEN=contract-token \
  zsh examples/quickstart.zsh      # works against tests/mock_server.py
TOKULY_BASE_URL=http://127.0.0.1:18087 zsh examples/streaming.zsh
```

Environment: zsh 5.8.1, curl 7.81.0, jq 1.6, python3 3.10.12.

## Bugs found while testing (fixed)

1. zsh keeps quotes literally in assoc subscripts (`a['k']=v` stores key
   `'k'`). Generator emits unquoted subscripts and validates the
   `[A-Za-z0-9._/]` charset.
2. `local path` clobbers tied `PATH`; `local status` hits the readonly
   special. Renamed to `rpc_path` / `http_status` (documented in README).
3. Missing `out.write(payload)` for the end frame in the encoder.

## Limitations (Tier 3, documented in README)

- protoJSON object API, not a typed SDK: no generated message types and no
  descriptor-driven field validation (bodies pass through as lowerCamelCase
  JSON; only JSON well-formedness is checked).
- Connect JSON only; Connect binary (proto) not supported.
- Fixed bearer token only; no refresh-token rotation.
- `TOKULY_LAST_*` globals do not propagate out of `$(...)` command
  substitution (shell semantics); read them after uncaptured calls.
- Streaming decode is incremental, but transport relies on `curl`.
