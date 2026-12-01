# AGENT_RESULT — VBA SDK (issue #1277, Tier 3)

## Scope

Implemented the Tokuly VBA SDK in `sdk/vba/` only. No files outside `sdk/vba/`
were created or modified; no git commits, pushes, or PRs were made.

## Layout

- `src/TokulyConfig.cls` — base URL / bearer token / timeout / `x-tokuly-client` (late-bound, no references)
- `src/TokulyError.cls` — HTTP status, Connect code/message/details, `x-tokuly-error` reason, raw body
- `src/TokulyClient.cls` — WinHTTP Connect-JSON transport: `SendUnary` (unary) + `StreamCall`
  (server-streaming, Connect envelope framing, optional per-message `Application.Run` callback)
- `src/TokulyJson.bas` — pure-VBA JSON parser/serializer (Dictionary/Collection, `\u` incl. surrogates)
- `src/TokulyStream.bas` — Connect streaming envelopes (flags + BE length) + pure-VBA UTF-8 codec
- `src/TokulyServices.bas` — dispatcher over the generated catalog (`TokulyCall`, `TokulyRpcKind`, counts)
- `generated/TokulyCatalog{,_01..04}.bas` — 123 service constants + full RPC kind table (generated)
- `generated/TokulyMethods_01..12.bas` — one wrapper Function per RPC, 1154 total (generated)
- `generated/manifest.json` — descriptor hash, counts, file list
- `tools/generate.py` — reproducible generator from `sdk/catalog/rpcs.json` (stdlib only)
- `examples/Example.bas` — `TokulyExampleMain` (unary, nested/enum, late-bound, streaming, error print)
- `tests/vba_harness.py` — Python parity mirror of the VBA transport logic
- `tests/test_contract.py`, `tests/test_generated.py`, `tests/run_tests.py`
- `README.md` — Japanese + English (install/build/test/example/support-tier/limitations)

## Commands run (exact) and results

1. `python3 sdk/vba/tools/generate.py`
   → `services=123 methods=1154 unary=1150 streaming=4 catalogParts=4 methodParts=12 sha=fe531241b339` — PASS
2. `cd sdk/vba && python3 tests/run_tests.py`
   → `Ran 25 tests ... OK` — PASS (stdlib only, local mock server, no credentials/network)
   - `test_contract.py` (12 tests): all 10 vectors of `sdk/contract/cases.json` — path `{service}/{method}`,
     bearer + `connect-protocol-version` headers, lowerCamelCase, nested/enum/repeated/int64-as-string/
     bytes-base64/Timestamp/oneof, Connect error (429 + reason `RATE_LIMITED` + details),
     non-JSON 502 raw body, streaming 2-message success, streaming end-frame error.
   - `test_generated.py` (13 tests): manifest hash/counts match `rpcs.json`, 123 constants,
     1154 catalog rows == 1154 wrappers, 4 streaming wrappers return `Collection`,
     regeneration is a byte-identical no-op, VBA structure (attributes, `Option Explicit`,
     balanced blocks, unique globals, wire-constant parity, no `.proto` parsing).

## Coverage

- Services: 123/123 (100%), RPCs: 1154/1154 (100%), of which unary 1150 and server-streaming 4.
- Source of truth: `sdk/catalog/rpcs.json` @ descriptor `fe531241…` (compiler-validated IR, not regex).

## Limitations (Tier 3, documented in README)

- Untyped protoJSON-string binding (no protobuf runtime exists for VBA); server-side schema validation.
- Connect JSON codec only (no binary); Windows-only (WinHTTP); synchronous only.
- Streaming is buffered to stream-close, then returned as a `Collection` (per-message callback available);
  unsuitable for infinite streams. Compressed frames rejected.
- Regeneration required after proto updates (hash recorded in `generated/manifest.json`).
- VBA sources cannot execute on Linux CI; behavior is verified via the parity harness + structural tests,
  plus an in-Excel smoke macro path (`examples/Example.bas` against a local mock).
