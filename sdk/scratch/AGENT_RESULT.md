# AGENT_RESULT — Tokuly Scratch SDK (sdk/scratch)

## Summary

Implemented the Scratch extension SDK as a **Tier 3 transport binding** (issue #1295 language target: Scratch).
Full API surface covered via descriptor-derived generation: **123 services / 1154 RPCs**
(descriptor `fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289`),
including all 4 server-streaming RPCs. Dependency-free: the extension loads as a
plain script / single-file bundle in Scratch 3.0 / TurboWarp and speaks Connect JSON.

## Layout (all inside `sdk/scratch/`)

- `src/tokuly_core.js` — UMD, zero-dependency Connect JSON client (`TokulyClient`,
  `TokulyError`, incremental `EnvelopeScanner`). Unary + server-streaming, token string/provider,
  `x-tokuly-client`, timeout/cancellation, full error preservation.
- `src/tokuly.js` — Scratch 3.0 extension (plain script): 18 blocks, `getInfo` with a
  generated 123-item service menu, method-name validation, hat-driven streaming.
- `generated/tokuly_catalog.{json,js}` — service/RPC table generated from `sdk/catalog/rpcs.json`.
- `generated/coverage.json` — counts + streaming list.
- `dist/tokuly.scratch.js` — concatenated single-file extension URL bundle (reproducible).
- `tools/generate.mjs` / `tools/build.mjs` — reproducible generators (`--check` drift mode).
- `tests/mock_server.mjs` — dependency-free mock serving the real `sdk/contract/cases.json`
  (unary JSON, Connect errors, non-JSON gateway error, Connect envelope-framed streams).
- `tests/contract.test.mjs` — 13 wire-behavior tests (all 10 contract vectors + extras).
- `tests/coverage.test.mjs` — 6 coverage tests (exact catalog match, streaming set, getInfo, dist bundle).
- `examples/node_demo.mjs`, `examples/hello.html`, `examples/project.json` — runnable without credentials.
- `README.md` — Japanese + English (install/build/test/example/support-tier notes).
- `package.json` — dev tooling only (no runtime dependencies), Node >= 18.

## Commands run (all from `sdk/scratch/`, Node v24.8.0)

| Command | Result |
| --- | --- |
| `node tools/generate.mjs` | pass — 123 services, 1154 methods (4 streaming) |
| `node tools/build.mjs` | pass — `dist/tokuly.scratch.js` (632430 bytes) |
| `node tools/generate.mjs --check && node tools/build.mjs --check` | pass — no drift |
| `node --test tests/contract.test.mjs tests/coverage.test.mjs` (`npm test`) | **pass — 19/19, 0 fail** |
| `node examples/node_demo.mjs` | pass — unary + error + 2-message stream |

No `git commit/push` performed; no files outside `sdk/scratch/` touched
(`git status` shows only the new untracked `sdk/scratch/` directory on my part).

## Coverage

- Services: 123/123, RPCs: 1154/1154 (verified method-by-method against `rpcs.json`,
  including path/kind/request/response types and descriptor hash).
- Streaming: 4/4 (`LocationService/WatchFriendLocations`, `LocationService/WatchLiveShare`,
  `MediaService/WatchAsset`, `FriendService/DiscoverNearby`).
- Contract vectors: 10/10 via local mock, zero network/credentials.

## Limitations (Tier 3, documented in README)

- No generated protobuf types: bodies are protoJSON plain objects (enums as strings,
  int64 as strings, bytes as base64, Timestamps as RFC 3339), passed through untouched.
- Shallow validation only (JSON-object shape + catalog service/method existence).
- One active stream per extension instance; generic service/method blocks instead of
  1154 per-RPC opcodes (idiomatic for Scratch).
- Tokens embedded in Scratch projects are plain text (documented warning).
