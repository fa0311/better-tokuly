# AGENT_RESULT — Tokuly COBOL SDK (issue #1291, Tier 3)

## Scope kept

- Wrote ONLY inside `sdk/cobol/` (plus this file). Verified with
  `git status --porcelain` (no modified tracked files) and `git diff --stat`
  (empty). No commits, pushes, or PRs; no changes to root/shared files,
  other `sdk/*` trees, `.github`, lockfiles, or git metadata.

## What was built

Tier-3 transport/bindings SDK: idiomatic COBOL `CALL` programs + copybooks,
a generated full-coverage RPC catalog, and a stdlib-only Connect JSON
transport helper (`bin/tokuly-cobol`, Python 3.8+, no third-party deps).

| Path | Contents |
|---|---|
| `src/TOKULY-CLIENT.cbl` | unary RPC: builds helper command, `CALL "SYSTEM"`, normalizes exit code, reads flat result summary into `TOKULY-RESULT` |
| `src/TOKULY-STREAM.cbl` | server-streaming RPC: same pattern, fills `TOKULY-FRAME-COUNT` |
| `src/TOKULY-LOOKUP.cbl` | `(service, method)` → Connect path/kind over the generated table |
| `copybooks/` | `TOKULY-CONFIG/REQUEST/RESULT/ERROR/STREAM.cpy` hand-written contracts |
| `generated/TOKULY-SERVICES.cpy` | generated dispatch table: all 123 services / 1154 RPCs |
| `generated/tokuly-catalog.json` | compact catalog embedded for the CLI |
| `generated/GENERATION.txt` | provenance (descriptor SHA, counts, hashes) |
| `bin/tokuly-cobol` | Connect JSON transport: `unary`, `stream`, `catalog`; exit 0/1/2/3 |
| `tools/generate_cobol.py` | reproducible generator from `sdk/catalog/rpcs.json` (+`sdk/ir/api.json` sha check); `--check` for drift |
| `examples/HELLO.cbl`, `WATCH.cbl`, `hello.sh` | minimal unary + streaming examples |
| `tests/mock_server.py` | stdlib mock implementing all `sdk/contract/cases.json` semantics incl. Connect envelope framing |
| `tests/test_contract.py` | 16 unittest cases, runnable without credentials or `cobc` |
| `README.md` | Japanese + English: install/build/test/example/support-tier/limitations |
| `Makefile` | `generate check build test example clean` |

## Exact commands run (all from repo root unless noted) — status

- `python3 sdk/cobol/tools/generate_cobol.py` → `generated 123 services / 1154 RPCs (unary 1150, streaming 4) sha=fe531241b339` — PASS
- `python3 sdk/cobol/tools/generate_cobol.py --check` → `OK: generated files match catalog …` — PASS
- `cd sdk/cobol && make test` → `Ran 16 tests … OK` (with GnuCOBOL 3.1.2 installed via `sudo apt-get install -y gnucobol`; before that, 15 pass + 1 skip) — PASS
- `cd sdk/cobol && make build` → `hello`, `watch` binaries — PASS
- `cd sdk/cobol && make example` → compiled `hello` prints `return=+0000 status=200` + response `{"capabilities": {"passkeysAvailable": true}}`; compiled `watch` prints `frames=000002`, both frames + `end.json` correct — PASS
- `sh sdk/cobol/examples/hello.sh http://127.0.0.1:18092` (against stdlib mock) — PASS, exit 0
- `cobc -fsyntax-only -free -I copybooks -I generated src/*.cbl examples/*.cbl` — PASS
- `git status --porcelain` / `git diff --stat` — no tracked files touched — PASS

## Coverage

- Services: 123/123, RPCs: 1154/1154 (1150 unary + 4 server-streaming:
  `LocationService/WatchFriendLocations`, `WatchLiveShare`,
  `MediaService/WatchAsset`, `FriendService/DiscoverNearby`).
- Descriptor SHA pinned: `fe531241b33992d7afbfa02515ac6955…`; catalog/IR/generator
  cross-checked in tests; copybook row for every RPC asserted by regex.
- Contract vectors covered: empty unary + bearer + lowerCamelCase, nested
  scalars, Timestamp/repeated/enum, int64-as-string, bytes-base64, oneof,
  Connect error (code/message/details/`x-tokuly-error`), non-JSON gateway
  error (status + rawBody), streaming success (2 frames + end), streaming
  end-frame error (permission_denied). Request-header assertions
  (content-type, connect-protocol-version, authorization) via mock log.
- COBOL programs themselves executed end-to-end against the mock
  (unary + streaming), not just the CLI.

## Limitations (Tier 3, also in README)

1. Not typed: protoJSON files in/out; JSON-syntax validation only, no
   descriptor-driven type checking (no COBOL protobuf runtime exists).
2. Connect JSON only; no binary protobuf wire format.
3. No client/bidi streaming (the API currently has none).
4. No async cancellation — timeouts only (`TOKULY-TIMEOUT-SECS`).
5. No token refresh/rotation (static token or `TOKULY_ACCESS_TOKEN` env).
6. `CALL "SYSTEM"` exit-code normalization covers GnuCOBOL wait-status and
   plain exit codes; unverified on non-GnuCOBOL runtimes.
7. `make example` uses fixed port 18091; `make test` uses an ephemeral port.
