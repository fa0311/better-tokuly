# OCaml SDK — agent result

## Commands run (all inside `sdk/ocaml`, no repo-wide changes)

- `sudo apt-get install -y ocaml dune libyojson-ocaml-dev ocaml-findlib`
  → OCaml 4.13.1, dune 2.9.1, yojson 1.7.0 (Ubuntu jammy apt). Pass.
- `python3 tools/generate.py` → wrote `lib/descriptors_gen.ml`,
  `lib/services_gen.ml`, `lib/clients_gen.ml`. Pass.
- `python3 tools/generate.py --check` → "generated files are up to date". Pass.
- `python3 tools/check_coverage.py` →
  `services: 123 methods: 1154 streaming: 4`, `coverage OK`. Pass.
- `dune build` → clean (dev-profile warnings-as-errors). Pass.
- `dune test` → `54 passed, 0 failed`. Pass.
- `python3 test/run_tests.py` (generate --check + coverage + build + unit +
  mock_server.py + e2e over real HTTP) → `RESULT: PASS`, e2e `17 passed,
  0 failed`. Pass.
- `dune exec examples/get_auth_capabilities.exe` and
  `dune exec examples/watch_locations.exe` against `test/mock_server.py`
  → correct JSON output, exit 0. Pass.
- `git status --porcelain` → only new files under `sdk/ocaml/` (plus other
  agents' sibling dirs); no tracked files modified; no commits made.

## Coverage

- Services: 123/123, RPCs: 1154/1154 (from `sdk/catalog/rpcs.json`).
- Server-streaming RPCs (4/4): `LocationService/WatchFriendLocations`,
  `LocationService/WatchLiveShare`, `MediaService/WatchAsset`,
  `FriendService/DiscoverNearby` — generated as `watch_*` streaming clients
  and exercised in unit (1-byte incremental feeds) and e2e tests.
- Request/response message tables: all 3006 messages + 244 enums embedded
  from `sdk/ir/api.json`; descriptor SHA
  `fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289`
  asserted in tests.
- Contract vectors (mirroring `sdk/contract/cases.json`, 10 cases): empty
  unary + bearer/Connect headers, protoJSON lowerCamelCase, nested message,
  enum, repeated, int64-string, bytes-base64, Timestamp, oneof, Connect
  error (status/code/message/details/`x-tokuly-error`), non-JSON gateway
  error (status + raw body), streaming data/end frames, streaming end error.

## Files

- `lib/service_desc.ml`, `tokuly_error.ml`, `config.ml`, `protojson.ml`,
  `connect.ml`, `transport.ml`, `validate.ml`, `client.ml` — hand-written.
- `lib/descriptors_gen.ml`, `services_gen.ml`, `clients_gen.ml` — generated,
  committed, reproducible via `tools/generate.py`.
- `test/test_all.ml` (54 unit/contract checks, fake transport),
  `test/test_e2e.ml` (17 checks over real HTTP),
  `test/mock_server.py` (stdlib-only Connect mock),
  `test/run_tests.py` (one-command verification).
- `tools/check_coverage.py`, `examples/` (2 samples), `README.md` (JA+EN),
  `dune-project`, `tokuly.opam`.

## Limitations (Tier 2, documented in README)

- Dynamic protoJSON SDK (`Yojson.Safe.t`), not typed protobuf records: no
  mature OCaml protobuf generator/runtime exists, so this is the strongest
  tier-appropriate shape. Pre-send descriptor validation rejects unknown
  fields, shape mismatches and oneof violations.
- Connect JSON transport only (no binary protobuf).
- `Transport.Unix_http` (stdlib sockets) is `http://`-only; `https://` goes
  through `Transport.Curl` or an injected `TRANSPORT` (e.g. cohttp). Default
  `Transport.Auto` dispatches on scheme.
- `timeout_ms` currently enforced only via curl `--max-time`.
- int64/uint64 checks are lenient (digit-count); `Any`/`Struct`/`ListValue`
  pass validation unchecked.
