# AGENT_RESULT — TypeScript (Effect-TS) SDK (`sdk/typescript-effect/`)

Tier 1 typed Effect-TS SDK for issue #1292. Idiomatic Effect API over the same
compiler-validated protobuf surface as the reference TypeScript SDK: generated
protobuf-es types, unary RPCs as `Effect<Response, ConnectError>`, server-streaming
RPCs as incrementally-decoded `Stream<Response, ConnectError>`, plus a `Layer`/`Context.Tag`
for sharing the client. Errors preserve Connect code/message/details/metadata including
`x-tokuly-error`; non-Connect gateway bodies are captured as `TokulyGatewayError`
(`httpStatus` + `rawBody`).

## Files written (all inside `sdk/typescript-effect/`)

- `package.json` (`@tokuly/sdk-effect` 0.1.0, deps: `effect@3.22.5`,
  `@bufbuild/protobuf@2.17.0`, `@connectrpc/connect@2.3.0`, `@connectrpc/connect-web@2.3.0`;
  devDeps incl. `@connectrpc/connect-node@2.3.0` for tests) — `pnpm-lock.yaml`,
  `pnpm-workspace.yaml` (build approvals for buf/esbuild) committed alongside.
- `tsconfig.json`, `buf.gen.yaml` (same generator config as the reference TS SDK).
- `src/types.ts` — `TokulyClientOptions`, token inputs (string | provider fn | context-free `Effect`).
- `src/client.ts` — `TokulyEffectClient` (+ `Tokuly` tag with `Live`/`LiveEffect` layers),
  `EffectServiceClient<S>` typing, gateway-aware fetch, `TokulyGatewayError`.
- `src/registry.ts` — generated from `sdk/catalog/rpcs.json` (do not edit).
- `src/index.ts` — public exports + all 27 generated `gen/*` domain namespaces.
- `src/gen/` — protobuf-es output for the whole proto tree (copied from the reference
  SDK's committed generation, then verified byte-identical via `buf generate`).
- `scripts/generate-registry.mjs` — catalog → `src/registry.ts` generator.
- `test/client.test.ts` — 16 unit tests (mock `fetch`, no network/credentials).
- `test/contract.test.ts` — all 10 `sdk/contract/cases.json` vectors against a local
  `@connectrpc/connect-node` mock server built from this package's own descriptors.
- `examples/basic.ts` — Effect + Stream + Layer usage.
- `README.md` — Japanese + English (install/build/test/example/support-tier notes).

## Commands run (from `sdk/typescript-effect/`, node v24.22.2, pnpm 12.21.0)

| Command | Result |
| --- | --- |
| `node scripts/generate-registry.mjs` | pass — `123 services, 1154 methods, sha=fe531241b339` |
| `pnpm install` (+ `pnpm approve-builds @bufbuild/buf esbuild`) | pass |
| `pnpm generate:proto` (`buf generate --template buf.gen.yaml ../..`, `protoc-gen-es` on `PATH`) | pass — deleted-file probe recreated byte-identical; full-tree regen shows no diff |
| `node --import tsx --test test/*.test.ts` | **pass — 26/26** (16 unit + 10 contract) |
| `node_modules/.bin/tsc --noEmit` | pass |
| `node --import tsx examples/basic.ts` (no server) | fails gracefully with `ConnectError [unknown]: fetch failed` (ECONNREFUSED), exit code set |

## Coverage

- API surface: **123/123 services, 1154/1154 RPCs** — asserted at runtime by scanning all
  generated service descriptors, cross-checked method-by-method against the generated
  `src/registry.ts` (names, lowerCamelCase local names, `unary` vs `server_streaming` kinds,
  Connect paths).
- Streaming: 4 server-streaming RPCs across 3 services, exposed as `Stream`; tests cover
  binary frame decoding, incremental delivery (`take(1)` on a never-ending stream resolves),
  mid-stream error frames, and both contract streaming vectors.
- Contract vectors: 10/10 pass — path, `content-type`/`connect-protocol-version`/`authorization`
  headers, protoJSON lowerCamelCase, nested messages, enums, repeated fields, int64-as-string,
  bytes-as-base64, Timestamp, oneof, Connect error (code/message/details/`x-tokuly-error`),
  non-JSON gateway error, streaming success + streaming error.
- Source of truth: protobuf `FileDescriptorSet`-derived artifacts only
  (`sdk/catalog/rpcs.json` for the registry; protobuf-es generated types for messages/services).
  No `.proto` text parsing.

## Limitations (documented in README)

- `TokulyGatewayError` keeps `name = "ConnectError"`: `ConnectError` customizes `instanceof`
  via `Symbol.hasInstance` and only recognizes subclasses under that exact name; renaming would
  make Connect's own plumbing double-wrap the error (found empirically, documented in code).
- Token `Effect` providers must be context-free (run with `Effect.runPromise` per request).
- No token refresh/rotation in the SDK; `timeoutMs` is the transport default (compose
  `Effect.timeout` per call); no gRPC/gRPC-Web; server streaming only (protos define no
  client/bidi streaming).
- Node >= 18 required (`fetch`, web streams); verified on node v24.22.2.
- No changes outside `sdk/typescript-effect/`: `git status` shows no tracked-file
  modifications; no commits or pushes made.
