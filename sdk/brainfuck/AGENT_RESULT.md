# AGENT_RESULT — Tokuly Brainfuck SDK (issue #1267, Tier 3)

## Scope / isolation

- Wrote ONLY inside `sdk/brainfuck/` (+ this file). No root/shared/other-SDK
  files touched, no `git commit/push`, no PR created (left for Devin).
- Read first: `sdk/README.md`, `sdk/catalog/README.md`, `sdk/contract/README.md`,
  `sdk/ir/README.md`, `sdk/contract/cases.json`, `sdk/contract/mock-server.mjs`,
  `sdk/typescript/src/client.ts`. Source of truth: protobuf descriptors / IR
  (`sdk/catalog/rpcs.json`, descriptor sha `fe531241…`), never `.proto` regex.

## What was built

- `interpreter/bf.py` — dependency-free Brainfuck interpreter (8 commands,
  wrapping 8-bit cells, growable tape, precomputed jumps, step budget).
- `src/tokuly.b`, `src/empty_body.b`, `examples/hello.b` — genuine Brainfuck
  programs (envelope emitter / `{}` builder / hello), generated reproducibly
  by `tools/generate.py`'s string emitter; human prose lives in a `[]`
  skip-loop so the files stay side-effect-free and valid BF.
- `host/client.py` — stdlib-only Connect JSON client: unary
  (`application/json` + `connect-protocol-version: 1` + bearer +
  `X-Tokuly-Client`), server-streaming (`application/connect+json`) decoded
  incrementally frame-by-frame, never buffered-then-yielded.
- `host/errors.py` — `TokulyError(status, code, message, details, headers,
  reason, raw)`; `reason` = `x-tokuly-error`.
- `host/bridge.py` — Brainfuck-in-the-loop: `.b` stdout → JSON body /
  `<service>/<method>\n<json>` envelope parsing.
- `host/framing.py` — Connect envelope encode/incremental-decode
  (data `0x00` / end `0x02`, end-frame Connect errors).
- `generated/clients.py` — 123 service classes, 1154 methods from
  `sdk/catalog/rpcs.json` (unary → `call`, server-streaming → `stream`
  iterator); `generated/services.b` — full RPC table as an executable BF
  program (catalog in skip-loop, prints summary line); `generated/manifest.json`.
- `tests/mock_server.py` — stdlib re-implementation of the contract mock
  (10 cases: unary/headers/lowerCamel/nested/enum/repeated/int64/bytes/
  Timestamp/oneof/Connect-error/non-JSON-gateway/stream success/stream error).
- `cli.py` — shell binding (`call` / `stream`, `--bf` body builder, exit 0/1/2).
- `examples/hello.py`, `examples/streaming.py` — runnable against the mock
  or a real endpoint via `TOKULY_BASE_URL` / `TOKULY_ACCESS_TOKEN`.
- `README.md` — Japanese + English, incl. install/build/test/example/tier notes.

## Exact commands run (from repo root unless noted)

All run with workdir `sdk/brainfuck` where marked (BF):

1. `python3 tools/generate.py` — PASS (writes 6 files; prints byte counts)
2. `python3 tools/generate.py --check` — PASS (`no drift: generated files match sdk/catalog/rpcs.json`)
3. `python3 run_tests.py` — **PASS: 30 tests, 0 failures, 0 errors**
   - `test_interpreter` (13): hello-world, echo/EOF, wrap, underflow,
     bracket errors, step budget, generated `.b` execution, catalog report
   - `test_contract` (12): empty unary + path/headers/token, nested/enum/bool,
     well-known types incl. `勉強会`, int64-as-string, bytes base64, oneof,
     Connect error (429/`resource_exhausted`/`RATE_LIMITED`/details),
     non-JSON 502 + raw body, streaming success (incremental iterator,
     2 frames), streaming end-error, BF envelope driving a real call,
     generated service client
   - `test_coverage` (5): 123 services / 1154 RPCs vs catalog, every RPC has a
     method, streaming kinds (4) match manifest, paths `/{service}/{method}`
4. `python3 examples/hello.py` — PASS (mock; envelope → `{'capabilities':
   {'passkeysAvailable': True}}`)
5. `python3 examples/streaming.py` — PASS (mock; 2 frames, clean end)
6. CLI via in-process mock (`cli.main`): unary rc=0, stream rc=0 (2 lines),
   Connect-error rc=2 with full JSON detail on stderr — PASS
7. `python3 -c ast.parse(...)` on `generated/clients.py`, `host/client.py` — PASS

## Coverage

- Services: **123/123**, RPCs: **1154/1154** (1150 unary + 4 server-streaming),
  verified mechanically against `sdk/catalog/rpcs.json`
  (descriptor sha `fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289`).
- The 4 server-streaming RPCs (`WatchFriendLocations`, `WatchLiveShare`,
  `WatchAsset`, `DiscoverNearby`) are exposed as incremental iterators and
  covered by success + end-error contract tests.

## Limitations (Tier 3, documented in README too)

- No generated protobuf types / typed clients / Connect binary: impossible in
  pure Brainfuck (no sockets/TLS/JSON/async). Bodies are protoJSON dicts
  passed through byte-identical; validation is catalog lookup, not per-field
  schema validation.
- No client/bidi streaming today (none exist in the API: all 4 non-unary RPCs
  are server-streaming); the framing layer is flag-dispatched for extension.
- Sync-only streaming; no auto token refresh (provider callable supported);
  timeout configurable, cancellation = abandon iteration.
- `generated/clients.py` + `generated/services.b` are committed and
  reproducible (`--check` clean); `.b` emitters use one-cell-per-char
  encoding (auditable over compact).
