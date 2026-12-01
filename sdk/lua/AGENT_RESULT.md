# AGENT_RESULT — Tokuly Lua SDK (issue #1293, Tier 2)

## Commands run (exact) and results

All commands run from the repo root `the repository root`
unless noted. No git commits / pushes / PRs created (per instructions).

| # | Command | Result |
| --- | --- | --- |
| 1 | `python3 sdk/lua/tools/generate.py` | PASS — `wrote sdk/lua/src/tokuly/catalog.lua (123 services / 1154 RPCs)`, `wrote sdk/lua/src/tokuly/schema.lua (3006 messages / 244 enums)` |
| 2 | `python3 sdk/lua/tools/generate.py --check` | PASS — `generated files up to date: 123 services / 1154 RPCs` |
| 3 | `cd sdk/lua && texlua spec/run.lua` (Lua 5.3) | PASS — `155 checks, 0 failures` |
| 4 | `cd sdk/lua && texluajit --luaonly spec/run.lua` (Lua 5.1) | PASS — `155 checks, 0 failures` |
| 5 | `sh sdk/lua/tools/e2e.sh` (starts reference `sdk/contract/mock-server.mjs` on port 18742, live HTTP via curl) | PASS — `18 checks, 0 failures` |
| 6 | `cd sdk/lua && texlua examples/main.lua` (+ `--luaonly` variant) | PASS on both runtimes (offline mock transport) |

Lua runtimes used: `texlua` (Lua 5.3, TeX Live) and `texluajit --luaonly`
(Lua 5.1). No standalone `lua`/`luarocks` binary was installable in this
session (apt lock held by another agent), so tests were executed with the
available interpreters; code is written for Lua 5.1+ (no `goto`, no integer
division, no `string.pack`, no bitwise operators).

## Coverage

- **123 services / 1154 RPCs** (1150 unary + 4 server-streaming), generated
  from `sdk/catalog/rpcs.json` into `src/tokuly/catalog.lua`; dispatch tables
  built at runtime from the generated catalog — zero hand-written method names.
- **3006 messages / 244 enums** from `sdk/ir/api.json` into `src/tokuly/schema.lua`;
  request validation/normalization is descriptor-driven (`protojson`).
- Contract suite `sdk/contract/cases.json`: all **10 vectors** replayed
  in-process (`spec/test_contract.lua`) plus live over real HTTP
  (`spec/e2e_contract.lua`): paths, bearer + `connect-protocol-version: 1`
  headers, lowerCamelCase, nested/enum/repeated/int64-string/bytes-base64/
  Timestamp/oneof, Connect error code/message/details/`x-tokuly-error`,
  non-JSON gateway error (status + raw body), streaming data/end/error frames.
- Descriptor SHA-256 pinned in generated files; `--check` mode fails on drift.

## Files (all inside `sdk/lua/`, nothing else touched)

`src/tokuly/` — `init.lua` (client), `catalog.lua` + `schema.lua` (generated),
`protojson.lua`, `envelope.lua`, `errors.lua`, `transport.lua`, `services.lua`,
`json.lua` + `base64.lua` (vendored pure-Lua, zero deps); `spec/` 6 unit/contract
suites + live e2e script; `examples/main.lua`; `tools/generate.py` + `tools/e2e.sh`;
`tokuly-0.1.0-1.rockspec`; `README.md` (Japanese + English).

`git status` shows no modifications outside `sdk/lua/` (only other agents'
untracked sibling directories, untouched).

## Limitations (Tier 2, documented in README)

1. **No static protobuf message types** — Lua has no maintained protobuf
   runtime, so this is a dynamic SDK: schema-validated protoJSON tables, not
   Tier 1 typed clients. No hand-written `any`/untyped bypass: unknown request
   fields are rejected with `invalid_argument`.
2. **Connect JSON only** — binary proto payloads and compression (envelope flag
   `0x01`) are rejected, never negotiated.
3. **Synchronous blocking transport** (idiomatic Lua). Streaming decodes
   incrementally through a chunk-fed envelope decoder (never buffer-until-end
   as an API), but with a blocking transport iteration starts after the
   response arrives; transports returning `body_chunks` stream progressively.
4. `bytes` = raw Lua byte strings (base64-encoded on the wire); `int64/uint64`
   should be passed as decimal strings to stay exact past 2^53; `Timestamp`
   accepts RFC 3339 or `os.time()`; enum accepts names or numbers.
5. No client/bidi streaming in the current API surface; covered by the `kind`
   field if the IR ever gains them.
