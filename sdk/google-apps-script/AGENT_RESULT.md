# AGENT_RESULT — Google Apps Script SDK (issue #1276, Tier 3)

## Scope

Implemented the Tier 3 (transport/bindings) Google Apps Script SDK under
`sdk/google-apps-script/`. Nothing outside that directory was modified.
No commits, pushes, or PRs were created.

## Deliverables

- `src/TokulyCore.gs` — hand-written core: `Tokuly.createClient`,
  unary (`call`/`callDetailed`), server-streaming (`collect`/
  `collectDetailed`/`forEach`), per-service wrappers (`service()` with both
  `Method`/`method` names), `TokulyError` (httpStatus/code/message/details/
  headers/`x-tokuly-error` reason/rawBody), protoJSON helpers
  (`base64Encode`/`base64Decode`/`toTimestamp`/`int64`), Connect
  `application/connect+json` envelope decoder, UrlFetchApp (sync) + fetch
  (async, Node/tests) transports.
- `generated/ServiceCatalog.gs` — generated registry of all services/RPCs
  as compact tuples; **123 services / 1154 RPCs** (1150 unary + 4
  server-streaming), pinning `descriptorSha256`
  `fe531241…270cd7289`.
- `tools/generate.mjs` — stdlib-only generator from
  `sdk/catalog/rpcs.json` (never parses `.proto`); supports `--check`.
- `examples/Quickstart.gs` — GAS sample; `examples/node_quickstart.mjs` —
  runnable Node demo against the mock server.
- `test/mock_server.mjs` — zero-dependency mock replaying
  `sdk/contract/cases.json`, incl. real Connect envelope framing.
- `test/contract_test.mjs` — contract/smoke tests runnable without
  credentials; loads `.gs` sources via `vm` (same concatenation model as
  GAS), proving they parse/run without modules or npm.
- `README.md` (Japanese + English), `appsscript.json` (V8),
  `.clasp.json.example`, `package.json` (scripts only, no dependencies).

## Commands run (exact) and results

All with Node v24.22.2 (`$HOME/.nvm/versions/node/v24.22.2/bin/node`):

1. `node tools/generate.mjs`
   → PASS: `wrote generated/ServiceCatalog.gs: 123 services, 1154 methods.`
2. `node --test test/contract_test.mjs`
   → PASS: 14 tests, 14 pass, 0 fail. Covers: full-surface counts (123/1154,
   4 streaming with exact names), empty+bearer+Connect headers, nested/enum/
   lowerCamelCase, Timestamp/repeated/enum, int64-as-string, bytes-as-base64,
   oneof single member, Connect error (429/code/message/details/reason),
   non-JSON gateway error (502/rawBody), streaming success (2 data frames,
   connect+json headers), streaming end-frame error, unknown service/method
   fast-fail, helper/envelope unit decode, custom headers + client platform.
3. `node examples/node_quickstart.mjs`
   → PASS: prints SDK version, 123 services, unary + streaming results.
4. `node tools/generate.mjs --check`
   → PASS: `catalog is fresh: 123 services, 1154 methods.`

## Coverage

- API surface: 123/123 services, 1154/1154 RPCs (generated, none
  hand-picked). Verified in-test against `sdk/catalog/rpcs.json`
  (serviceCount/methodCount + descriptor SHA).
- Contract vectors: all 10 cases in `sdk/contract/cases.json` exercised
  (auth-capabilities, sign-in, update-space, follow-prefs, cut-out-subject,
  block-sender, connect-error, non-json-error, 2 streaming cases).

## Limitations (Tier 3, also documented in README)

- Untyped: plain protoJSON objects, no generated message types; field typos
  surface only at runtime. This is inherent to GAS (no protobuf runtime/npm)
  and is declared, not a gap.
- Server streaming is buffered, never incremental: UrlFetchApp returns the
  whole body, so `collect`/`forEach` deliver after full download. Envelope
  framing is decoded per the Connect protocol.
- `timeoutMs` applies only to the fetch (Node) adapter; GAS UrlFetchApp has
  no timeout knob. AbortSignal cancellation throws in GAS.
- Connect JSON transport only (no binary protobuf); no token refresh
  rotation; token providers must be synchronous in GAS.
