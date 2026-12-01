# AGENT_RESULT — Tokuly Python SDK (issue #1261)

## What was built

Tier 1 typed Python SDK in `sdk/python/` covering the full API surface:
**123 services / 1154 RPCs** (1150 unary + 4 server-streaming), verified against
`sdk/catalog/rpcs.json` (descriptor SHA
`fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289`).

- `src/tokuly/<domain>/v1/*_pb2.py` (30 files, incl. `buf/validate`): real
  `protoc`-generated protobuf types for all 3006 messages / 244 enums —
  no regex/`__init__`-level parsing of `.proto` text anywhere. Generated with
  `grpcio-tools` `protoc` (`Protobuf Python Version: 7.35.1`) against
  `proto/tokuly/**` + `buf/validate/validate.proto`, running on the environment's
  `protobuf 7.36.2` runtime.
- `src/tokuly/services.py` (generated): metadata for every service/RPC
  (path, kind, streaming flags, request/response types/modules).
- `src/tokuly/clients.py` (generated): typed sync + async client per service
  (e.g. `AuthServiceClient` / `AsyncAuthServiceClient`; `LiveClipServiceClient`
  vs `NotesClipServiceClient` where the short name collides), one snake_case
  method per RPC, plus `SERVICE_CLIENTS` / `ASYNC_SERVICE_CLIENTS` registries
  and `client.call(service, Method, request)` escape hatch.
- `src/tokuly/{client,transport,errors}.py` (hand-written): `TokulyClient` /
  `AsyncTokulyClient`, stdlib-`urllib` Connect transport (binary
  `application/proto` / `application/connect+proto` default, JSON
  `application/json` / `application/connect+json` fallback, protoJSON
  lowerCamelCase, incremental streaming frame decode), and `TokulyApiError`
  preserving HTTP status, Connect code/message/details (`Any` + `details_raw`),
  headers, `x-tokuly-error` (`reason`), and non-JSON `raw_body`.
- `tests/mock_server.py`, `tests/test_contract.py`, `tests/test_coverage.py`:
  in-process mock replaying all 10 `sdk/contract/cases.json` vectors in both
  framings; 27 `unittest` tests, runnable with no credentials.
- `examples/quickstart.py`: offline-by-default minimal example (`--live` for
  real API via `TOKULY_BASE_URL`/`TOKULY_ACCESS_TOKEN`).
- `tools/gen_clients.py` (+`--check`), `tools/regen_proto.sh`: reproducible
  regeneration. `README.md`: Japanese + English.

## Exact commands run (final state) — all PASS

```
cd sdk/python && PYTHONPATH=src python3 tools/gen_clients.py
# wrote services.py (123 services); wrote clients.py (1154 methods x sync/async)
# verified 2308 message references against generated pb2 modules

PYTHONPATH=src python3 tools/gen_clients.py --check   # via test_every_method.../test_generated_files_have_no_drift
PYTHONPATH=src python3 -m unittest discover -s tests  # Ran 27 tests — OK
python3 examples/quickstart.py                        # passkeys_available=True

python3 -m venv .venv-test
.venv-test/bin/pip install -q ./sdk/python   # tokuly 0.1.0 + protobuf 7.36.2
.venv-test/bin/python -m unittest discover -s tests  # Ran 27 tests — OK (installed wheel)
```

Coverage: 123/123 services, 1154/1154 RPCs, 4/4 server-streaming RPCs
(`LocationService/WatchFriendLocations`, `LocationService/WatchLiveShare`,
`MediaService/WatchAsset`, `FriendService/DiscoverNearby`) — asserted in
`test_coverage.py` against the catalog, including descriptor SHA, CONNECT
paths, and request/response message full names.

## Limitations (documented in README)

- No client/bidi streaming: current protos contain none (catalog `kind` is
  `unary`/`server_streaming` only); transport + generator must grow if added.
- Async transport runs the dependency-free sync core on worker threads
  (`asyncio.to_thread`; streaming via queue-fed async generator) — no
  `aiohttp`/`httpx` required, but not native non-blocking I/O.
- Unknown error-detail types are kept verbatim in `details_raw`; known scalar
  wrappers / struct payloads are packed into `Any`.
- Environment note (not an SDK defect): this box's Ubuntu system `pip 22.0.2`
  builds any PEP 621 project as `UNKNOWN-0.0.0` with setuptools 84 (it installs
  `packaging`+`wheel` as backend deps and ignores `[project]`); a fresh
  virtualenv + `pip install .` builds and installs `tokuly-0.1.0` correctly
  (proven above, incl. running the suite against the installed wheel).

## Isolation

No commits, no pushes, no PRs. `git status` shows zero tracked-file
modifications; the only change is the new untracked `sdk/python/` tree.
Sibling `sdk/*` directories and all shared files were not touched.
