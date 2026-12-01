# Swift SDK — AGENT_RESULT

## Summary

Implemented the Tokuly Swift SDK in `sdk/swift/` as a zero-dependency Swift
Package (Foundation + URLSession only) with **complete API coverage generated
from the compiler-validated catalog**: 123 services / 1154 RPCs (1150 unary
`async` methods + 4 server-streaming `AsyncThrowingStream` methods). The only
information source is `sdk/catalog/rpcs.json` (descriptor SHA-256
`fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289`);
no `.proto` text is parsed anywhere.

## Deliverables

- `Package.swift` — library `Tokuly`, executable `HelloTokuly`, test target
  `TokulyTests`. No third-party dependencies.
- `Sources/Tokuly/` — hand-written core: `TokulyClient.swift`,
  `ConnectTransport.swift` (Connect JSON unary + incremental
  delegate-based server streaming), `TokulyError.swift` (HTTP status, Connect
  code/message/details, headers, `x-tokuly-error`, raw body),
  `TokulyValue.swift` (lossless protoJSON model: lowerCamelCase passthrough,
  int64-as-string, base64 bytes, timestamps, enum names), `TokulyConfig.swift`.
- `Sources/Tokuly/Generated/` — `ServiceCatalog.swift` (all descriptors +
  descriptor hash), `ClientServices.swift` (123 client properties),
  `Services/*.swift` (123 generated per-service clients).
- `Scripts/generate_services.py` — reproducible generator (stdlib only).
- `Scripts/generate-protos.sh` — documented Tier-1 upgrade path
  (buf + `protoc-gen-swift`).
- `Tests/TokulyTests/TokulyTests.swift` — 10 XCTest cases (URLProtocol stub).
- `Tests/contract_check.py` — 41 toolchain-free contract checks.
- `Examples/HelloTokuly/main.swift` — minimal example (unary + generic +
  streaming).
- `README.md` — Japanese + English (install/build/test/example/support tier).

## Commands run (all from `sdk/swift/` unless noted)

| Command | Result |
|---|---|
| `python3 Scripts/generate_services.py` | PASS — `services=123 methods=1154 streaming=4 sha=fe531241b339` |
| `python3 Tests/contract_check.py` | PASS — **41 passed, 0 failed** (coverage, reproducibility, mock-server wire behavior for all 10 `cases.json` scenarios, static source checks) |
| `swift build` (Swift 6.1, Ubuntu 22.04, toolchain from `download.swift.org`) | **Build complete!** — library, `HelloTokuly`, tests all compile |
| `swift test` | PASS — **10 tests, 0 failures** (`Executed 10 tests, with 0 failures`) |

Toolchain used (outside the repo, `/tmp` only):
`swift-6.1-RELEASE-ubuntu22.04.tar.gz` from `download.swift.org`, extracted to
`/tmp/opencode/swift-tc`. Two source fixes came out of real compilation:
missing `FoundationNetworking` import on Linux (`TokulyConfig.swift`), and
Dictionary-optional subscript chaining in tests.

## Coverage

- Services: **123/123** — every service in `rpcs.json` has a generated
  `*ServiceClient` struct plus a `TokulyClient` property. The one short-name
  collision (`tokuly.live.v1.ClipService` vs `tokuly.notes.v1.ClipService`)
  is disambiguated as `liveClipService` / `notesClipService`.
- RPCs: **1154/1154** — every method present with the exact Connect path
  (`/service/Method`), correct `unary` vs `server_streaming` mapping, and
  request/response message names in doc comments. Verified mechanically by
  `contract_check.py` (string-level) and `TokulyTests.testCatalogCoversWholeAPISurface`.
- Contract vectors: all 10 `sdk/contract/cases.json` scenarios covered
  (empty unary, bearer/Connect headers, lowerCamelCase nesting, enum,
  repeated, int64-as-string, base64 bytes, Timestamp, oneof, Connect error
  with details + `x-tokuly-error`, non-JSON gateway error, streaming
  data/end/error frames).

## Limitations (honest tier statement)

- **Message payloads are dynamic (Tier-2-equivalent), transport/coverage is
  complete.** Request/response bodies are `ProtoJSONObject`
  (`[String: TokulyValue]`), not static `swift-protobuf` structs: generating
  3006 message types required `protoc-gen-swift`/buf codegen that is run in
  CI on machines with the Swift toolchain, not in this run. The upgrade path
  is scripted (`Scripts/generate-protos.sh`) and the transport needs no
  changes to adopt it.
- **Connect JSON only** (protoJSON). Connect binary (`application/proto`)
  is not implemented; no `protoc-gen-swift` runtime is bundled, so there is
  nothing to decode binary with yet.
- No client/bidi streaming (the protos define none; `TokulyMethodKind` is
  the reserved extension point). No SDK-side refresh-token rotation (by
  design; use `accessTokenProvider`).
- `swift build`/`swift test` need a Swift 5.9+ toolchain; without one,
  `python3 Tests/contract_check.py` is the runnable contract proof.

## Isolation

- Wrote only inside `sdk/swift/` (plus toolchain tarball/extraction under
  `/tmp/opencode`, outside the repo; `.build/` removed afterwards).
- No edits to root files, other `sdk/*` directories, `.github`, lockfiles,
  or git metadata. No commits/pushes/PRs.
- `git status` shows zero modifications to tracked files; the only change
  is the new untracked directory `sdk/swift/`.
