# Zig SDK — AGENT_RESULT

## Scope

Implemented the Tier 1 issue #1263 target for **Zig** as a **Tier 2 generated
dynamic SDK** (declared as such in `README.md`): Zig has no mature protobuf
generator/runtime, so messages travel as protoJSON while all services, RPCs,
paths, and streaming kinds are generated from the compiler-validated
`sdk/catalog/rpcs.json` (descriptor SHA-256
`fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289`).

Work directory constraint honored: every file written is inside `sdk/zig/`.
No commits, no pushes, no PRs, no edits outside `sdk/zig/`.

## Deliverables (all under `sdk/zig/`)

- `src/tokuly.zig` — public root (re-exports; `TokulyClient`, `Stream`, `JsonDoc`, `ErrorInfo`, `services`, `catalog`, …).
- `src/config.zig` — base URL trimming, bearer token / provider, platform header.
- `src/connect.zig` — Connect constants, `ErrorInfo` (status/code/message/details/headers/`x-tokuly-error`/raw body), Connect JSON error parsing, 5-byte envelope encode/decode, incremental `EnvelopeSplitter`.
- `src/protojson.zig` — protoJSON convention helpers (int64 strings, base64 bytes, enum names, RFC 3339 timestamps, oneof exclusivity).
- `src/client.zig` — `std.http.Client` transport: unary `callUnary`, server-streaming `callStream` → incremental `Stream` iterator, `lastError()` inspection. `error.TokulyApiError` on API failures.
- `src/generated/catalog.zig` — generated: 123 services / 1154 RPC descriptors + `findService`/`findByPath`.
- `src/generated/services.zig` — generated: nested `tokuly.<domain>.v1.<Service>` namespaces with a wrapper for **every** RPC (1154) + `init()` binders (123).
- `tools/generate.py` — deterministic generator from `../catalog/rpcs.json` (+ type cross-check vs `../ir/api.json`); output is `zig fmt`-clean.
- `src/test_server.zig` — test-only raw-TCP HTTP/1.1 mock.
- `src/contract_tests.zig` — 14 tests: all 10 `sdk/contract/cases.json` vectors (unary/error/streaming), catalog coverage, generated-wrapper checks, and a full 1154-RPC sweep.
- `tests/smoke.py` — stdlib-only offline check (counts, SHA, wrapper presence, regeneration reproducibility). No Zig needed.
- `examples/basic.zig` — unary + streaming example (`zig build run-basic -- <base-url>`).
- `README.md` — Japanese + English: install/build/test/example, tier, limitations.
- `build.zig` / `build.zig.zon` — dependency-free package; steps `test`, `run-basic`, `example`.

## Commands run (exact) — all PASS

Zig 0.15.2 used from a temporary Zig 0.15.2 toolchain (downloaded
from ziglang.org; no system install, nothing added to the repo).

```
cd sdk/zig && python3 tools/generate.py
# generated 123 services / 1154 methods (4 streaming) from .../sdk/catalog/rpcs.json

export PATH=<zig-0.15.2-toolchain>:$PATH
zig build            # EXIT=0 (static lib)
zig build example    # EXIT=0
zig build test       # EXIT=0 — 29/29 test blocks pass
zig fmt --check src/ examples/ build.zig   # clean, no output
python3 tests/smoke.py
# smoke: all checks passed (123 services, 1154 methods)

# example end-to-end vs throwaway local mock (python http.server, /tmp only):
zig build run-basic -- http://127.0.0.1:18080
# auth capabilities: {"passkeysAvailable":true}
# stream message 1: {"location":{"userId":"user-1"}}
# stream ended after 1 message(s)
```

## Test detail (`zig build test`, 29 blocks)

- `src/connect.zig` (8): envelope round-trip, end-bit, 1-byte-at-a-time splitter feeds, coalesced envelopes, error parse/details/known-code, malformed body, content-type sniffing, header lookup.
- `src/config.zig` (3): slash trimming, path join, provider-beats-static token.
- `src/protojson.zig` (3): base64 round-trip, int64 strings, enum/timestamp shapes.
- `src/contract_tests.zig` (14): all 10 contract vectors incl. 429+`x-tokuly-error` preservation, 502 raw body, chunked streaming success (2 messages), streaming end-frame error; catalog counts (123/1154/4, 1150 unary, 3 streaming services, 4 named streaming RPCs, descriptor SHA); generated unary + streaming wrapper calls; **sweep invoking all 1154 RPCs** (unary → `{}` round-trip, streaming → 1 envelope + clean end) asserting each request path.
- `src/tokuly.zig` (1): root `refAllDecls` aggregator.

## Coverage

- Services: 123/123. RPCs: 1154/1154 wrappers (`Client.CallError!JsonDoc` unary, `Client.CallError!*Stream` streaming), verified by sweep + `tests/smoke.py` (0 missing).
- Server-streaming: 4/4 RPCs via incremental envelope decode; never buffers a whole stream.
- Error/metadata: HTTP status, Connect code/message/details, all response headers, `x-tokuly-error`, non-JSON raw bodies — preserved and asserted in contract tests.
- Request contract asserted: `POST {service}/{Method}` paths, `content-type`, `connect-protocol-version: 1`, bearer auth, `x-tokuly-client`.

## Limitations (also in README)

1. Tier 2, not typed: protoJSON in/out (`std.json.Value`); no generated message structs; no strict schema validation (conventions checked, required-field checks not performed).
2. Connect JSON only; no `application/proto` binary (no Zig protobuf runtime).
3. No redirect following on streams (unary follows `std.http.Client` defaults).
4. `timeout_ms` is reserved: current `std.http.Client` exposes no timeout knob; OS defaults apply.
5. One in-flight call per client instance (shared `lastError` slot); use separate instances concurrently.
