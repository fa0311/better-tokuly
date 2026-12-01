# AGENT_RESULT — Nim SDK (issue #1285, Tier 2)

Work directory: `the repository root` (only `sdk/nim/` was written).
Toolchain: Nim 2.4.2 + nimble 0.26.2 installed via choosenim during this run
(`~/.nimble/bin` on PATH). Python 3.10 used only for the generator script.

## Deliverables (all inside `sdk/nim/`)

- `tokuly.nimble` — package (`tokuly` 0.1.0, `requires "nim >= 2.0.0"`,
  no package dependencies), tasks `test` / `generate` / `example`
- `src/tokuly.nim` — top-level re-export
- `src/tokuly/client.nim` — `TokulyClient` config (baseUrl, access token or
  provider, timeoutMs, clientPlatform, extra headers, opt-in validation),
  unary + server-streaming transport, sync (`httpclient`) and async
  (`asyncdispatch`) variants, `Connection: close` per fresh connection
- `src/tokuly/connect.nim` — Connect v1 JSON helpers: envelope
  encode/decode (flag + BE32 length), end-frame error parsing, header folding,
  `x-tokuly-error` extraction, non-JSON gateway error preservation
- `src/tokuly/errors.nim` — `TokulyError` (httpStatus/code/message/details/
  headers/reason/rawBody) + `TokulyValidationError`
- `src/tokuly/schema.nim` — opt-in descriptor-driven validation against the
  vendored slim schema (objects, lowerCamelCase fields, repeated, enum,
  int64-as-string, bytes-base64, Timestamp/wrappers/Any/Struct/map special
  cases; unknown messages pass through)
- `src/tokuly/services.nim` — GENERATED (do not hand-edit): 123 service
  clients, 1154 RPC wrappers (sync + async for unary; collect + callback +
  async-collect for streaming), `TokulyRpcs` catalog table, `findRpc`,
  `call`/`callStream`/`callAsync`/`callStreamAsync` escape hatches
- `src/tokuly/schema_data.json` — GENERATED: 3006 messages + 244 enums,
  embedded via `staticRead`
- `tools/generate_services.py` — stdlib-only reproducible generator reading
  `../catalog/rpcs.json` + `../ir/api.json` (asserts descriptor SHA-256,
  123 services, 1154 methods)
- `tests/test_contract.nim` — offline suite: in-process mock
  (`std/asynchttpserver` in a worker thread) replaying all 10 vectors of
  `sdk/contract/cases.json` with genuine Connect framing
- `examples/basic.nim` — minimal unary + streaming + async + error sample
- `README.md` — Japanese + English (install/build/test/example/tier/limits)
- `.gitignore` — Nim artifacts

## Exact commands run (from `sdk/nim/` unless noted) — all PASS

```
python3 tools/generate_services.py
# wrote src/tokuly/services.nim (1154 RPCs)
# wrote src/tokuly/schema_data.json (3006 messages, 244 enums, 633253 bytes)

nim c --threads:on --hints:off -r tests/test_contract.nim
# passes: 4678, failures: 0   (exit 0)

nimble test
# passes: 4678, failures: 0   (exit 0; same suite via the nimble task)

nim c --threads:on --hints:off examples/basic.nim
# exit 0 (compile check; needs a real endpoint to run)

python3 tools/generate_services.py   # run twice
# byte-identical outputs (md5 match) — regeneration is idempotent
```

Regeneration determinism: `md5sum` before/after re-run identical for both
generated files. No compiler warnings with default warning set. `git status`
confirms writes only under `sdk/nim/` (untracked dir; nothing else touched,
no commits made).

## Coverage

- Services: 123/123, RPCs: 1154/1154 — asserted at test time by comparing
  every `findRpc(service, rpc)` entry (path, kind, requestType, responseType)
  against `sdk/catalog/rpcs.json`; `TokulyDescriptorSha256 ==
  fe531241…cd728`.
- Unary: 1150/1150 wrapped (sync + async). Server-streaming: 4/4 wrapped
  (`geo.v1.LocationService/WatchFriendLocations`, `WatchLiveShare`,
  `media.v1.MediaService/WatchAsset`, `social.v1.FriendService/DiscoverNearby`;
  collect + callback + async-collect each).
- Contract vectors: 10/10 pass — unary path/headers (`content-type`,
  `connect-protocol-version`, `authorization: Bearer`), lowerCamelCase +
  nested/enum/repeated/int64/bytes/Timestamp/oneof round-trips, success
  decode, Connect error (429/code/message/details/reason), non-JSON gateway
  error (502/raw body), streaming data frames + end frame + end-frame error.
- Schema: 3006 messages + 244 enums vendored from the same descriptor hash.

## Limitations (documented in README)

1. Tier 2 dynamic SDK, not Tier 1: Nim has no maintained protobuf
   generator/runtime (only immature/unmaintained `protobuf-nim`-style
   projects), so requests/responses are protoJSON `JsonNode`, not static
   Nim types. Opt-in descriptor validation mitigates this but is not a
   type system.
2. Connect JSON only — no Connect binary/proto format.
3. HTTP bodies are buffered by stdlib `httpclient`; Connect envelopes are
   decoded incrementally from the buffer (callback variant recommended for
   very large streams).
4. Fresh `Connection: close` connection per RPC (no pooling — required to
   avoid an `asynchttpserver`/keep-alive `EBADF` teardown hazard found while
   testing, and harmless for real servers).
5. Async calls ignore `timeoutMs` (stdlib `AsyncHttpClient` has no timeout).
6. No client/bidi streaming (absent from the current 1154-RPC surface).
7. Real-oneof enforcement is structural pass-through; validation rejects
   unknown fields/types but does not model oneof exclusivity.
8. HTTPS requires compiling with `-d:ssl` + OpenSSL.
