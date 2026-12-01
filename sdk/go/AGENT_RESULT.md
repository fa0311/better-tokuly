# AGENT_RESULT — Tokuly Go SDK (`sdk/go`)

## What was built

Tier 1-class Go SDK for the Tokuly public API (`github.com/tokuly/tokuly-go`,
Go 1.18+, single dependency `google.golang.org/protobuf v1.33.0`):

- Connect-protocol client: unary (`application/json`, or `application/proto`
  with `UseBinaryFormat`) plus server-streaming via Connect envelopes
  (`application/connect+json`) decoded incrementally (`Stream.Next()`).
- Full API surface generated from `sdk/catalog/rpcs.json`:
  **123 services / 1154 RPCs** (1150 unary + 4 server-streaming), each as a
  method on a generated per-service client (`services_gen.go`), with the full
  method table in `catalog_gen.go` and a generic `Client.Service(name)`
  escape hatch.
- Real protobuf typing from the compiler-validated `FileDescriptorSet`:
  `descriptors.bin` (copied from `sdk/ir/descriptors.bin`, SHA-256 verified)
  is embedded and loaded into the official protobuf runtime (`protodesc` +
  `dynamicpb` + `protojson`). Requests are schema-validated and normalized to
  canonical protoJSON (lowerCamelCase, string int64, base64 bytes, RFC 3339
  timestamps, enum names, strict oneof); binary framing uses real
  `proto.Marshal`/`Unmarshal`.
- `*ConnectError` preserves HTTP status, Connect code/message/details,
  response metadata, `x-tokuly-error` reason, and raw non-JSON bodies.
- Bilingual README, minimal example (`examples/`), reproducible generator
  (`gen/generate.py`), contract/catalog tests runnable without credentials.

## Files (all inside `sdk/go/`)

`doc.go`, `client.go`, `errors.go`, `protocol.go`, `stream.go`,
`registry.go`, `catalog.go`, `catalog_gen.go` (generated),
`services_gen.go` (generated), `descriptors.bin` (generated copy),
`go.mod`, `go.sum`, `catalog_test.go`, `contract_test.go`,
`gen/generate.py`, `examples/main.go`, `README.md`, `AGENT_RESULT.md`.

## Commands run (from repo root unless noted) — all PASS

| Command | Result |
|---|---|
| `cd sdk/go && python3 gen/generate.py` | OK — 123 services, 1154 RPCs, descriptor `fe531241b339...`; re-run is byte-stable (`md5sum -c` OK) and `gofmt`-clean |
| `go build ./...` | OK |
| `go vet ./...` | OK |
| `go test -count=1 -v ./...` | **PASS — 19/19 tests** in ~0.9s (see below) |
| `gofmt -l .` | clean (no output) |

### Test results (`go test -count=1 -v ./...`)

- `TestCatalogCoverage` — PASS (123 services, 1154 methods, kinds `{unary:1150 server_streaming:4}`; descriptor SHA matches; every catalog entry resolves; reflection check that all 123 accessors and all 1154 RPC methods exist with correct unary/streaming shapes)
- Contract equivalents of all 10 `sdk/contract/cases.json` vectors — PASS: `TestAuthCapabilitiesSuccess`, `TestSignInNestedScalars`, `TestUpdateSpaceWellKnownTypes`, `TestFollowPrefsInt64`, `TestCutOutSubjectBytes`, `TestBlockSenderOneof`, `TestConnectErrorPreserved` (status 429, code/message/details/`x-tokuly-error` kept), `TestNonJSONGatewayError` (502 + raw body + inferred `unavailable`), `TestWatchFriendLocationsStream` (2 messages), `TestWatchLiveShareStreamError` (end-frame `permission_denied`)
- `TestRequestFieldNormalization` — PASS (snake_case input normalized to lowerCamelCase)
- `TestStreamingIsIncremental` — PASS (first message delivered while server holds stream open)
- `TestEnvelopeWireFormat` — PASS (flags `0x00`/`0x02` + big-endian length vector)
- `TestBinaryUnaryRoundTrip` — PASS (`application/proto` request/response)
- `TestClientTimeout`, `TestContextCancel`, `TestTokenProviderAndHeaders`, `TestRequestValidation` — PASS

Note: Node.js is not installed in this environment, so the reference
`sdk/contract/mock-server.mjs` could not be executed; tests use an
equivalent in-process `httptest` mock implementing the same case semantics
(path + canonical-body matching, Connect error/stream framing), which
`sdk/contract/README.md` explicitly allows.

## Limitations (documented in README)

1. Message/request types are dynamic (`map[string]interface{}` protoJSON
   objects backed by real descriptors) rather than static `.pb.go` from
   `protoc-gen-go`, because no buf/protoc toolchain exists in this
   environment. Send-side schema validation and canonical encoding give
   equivalent wire-level type safety.
2. Server streaming uses `application/connect+json` envelopes in both modes
   (servers must accept either per the Connect spec; the shared contract pins
   streaming to connect+json). Unary honors `UseBinaryFormat` fully.
3. No refresh-token rotation (`TokenProvider` supplies the current token).
4. `go.mod` targets Go 1.18 (the environment toolchain); newer Go versions
   work as well.
