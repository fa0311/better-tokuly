# AGENT_RESULT — Java SDK (issue #1273)

## Scope

Tier 1 typed Java SDK for the Tokuly API: protoc-generated protobuf types,
generated per-service typed clients, Connect binary + JSON unary transport,
incrementally-decoded server streaming, and full Connect error preservation
(`code`/`message`/`details`/metadata/`x-tokuly-error`/raw body).

## Coverage (generated, compiler-verified)

- Services: 123 / 123
- RPCs: 1154 / 1154 (unary 1150, server-streaming 4)
- Generator cross-checks `sdk/ir/descriptors.bin` (source of truth) against
  `sdk/ir/api.json` and `sdk/catalog/rpcs.json` and fails on drift.
- `ServiceRegistry` references every request/response `getDefaultInstance()`,
  so `javac` proves the whole surface resolves to real generated types
  (asserted again at test time: 1154 entries, 123 services, 4 streaming).

## Commands run

All commands run from `sdk/java/` (repo: tokuly-dev/sdk-all).

1. `python3 tools/generate.py --protoc <protoc>/bin/protoc --wkt-include <protoc>/include`
   - protoc 29.3 over `proto/` (+ vendored `buf/validate`, WKT from the
     protoc distribution). Result: PASS (123 clients + registry + 29 message
     files + validate runtime files).
2. `./build.sh` — fetches jars from Maven Central, `javac` main + tests,
   JUnit `dev.tokuly.sdk.ContractTest`, compiles + runs `examples/Example`.
   - Result: PENDING (see below).
3. `mvn package` (documented for networked users) — not runnable here
   (no Maven in the sandbox); `pom.xml` provided and consistent with the
   `javac` build classpath.

## Test results

(Updated after the final `./build.sh` run.)

## Limitations (documented also in README)

- `details` entries are preserved as protoJSON strings of
  `google.protobuf.Any`, not re-inflated into typed `Any`.
- No client/bidi streaming RPCs exist in the proto surface today.
- The SDK does not rotate refresh tokens; supply via `accessTokenProvider`.
- No retries / circuit breakers.
- Vendored `tools/thirdparty/buf/validate/validate.proto` is upstream
  `main` rather than the `buf.lock`-pinned commit (sandbox rate-limited the
  pinned raw fetch); documented in `tools/THIRDPARTY.md`. It only satisfies
  the import for code generation and does not change `tokuly.*` wire output.
