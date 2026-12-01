# AGENT_RESULT — Pascal SDK (issue #1288, Tier 2)

## What was built

Idiomatic Free Pascal / Delphi-compatible SDK under `sdk/pascal/` only.
No root files, shared SDK files, other language directories, lockfiles or
git metadata were touched (`git status` shows only the new `sdk/pascal/`
tree; zero modifications to tracked files). No commits, pushes or PRs.

- Runtime (`src/`, hand-written, RTL only — `fphttpclient`, `fpjson`,
  `opensslsockets`): `tokulyerrors`, `tokulyjson`, `tokulyenvelope`,
  `tokulytransport`, `tokulydescriptors`, `tokulyclient`.
- Generated (`generated/`, via `tools/gen_pascal.py` from
  `sdk/catalog/rpcs.json` + `sdk/ir/api.json` — never `.proto` text):
  `tokulycatalog.pas`, `tokulyservices.pas`, `descriptors.json`.
- `README.md` (Japanese + English), `examples/example.pas`,
  `tests/tokuly_contract_tests.pas` (FPC), `tests/mock_server.py` (stdlib),
  `tests/run_contract_tests.py` (orchestrator).

## Exact commands run (from `sdk/pascal/`)

```bash
python3 tools/gen_pascal.py
# -> services=123 rpcs=1154 streaming=4 messages=3006 enums=244 sha=fe531241b339

fpc -Mobjfpc -Sh -Fu./src -Fu./generated -FU./tests/.build -FE./tests/.build \
  tests/tokuly_contract_tests.pas

python3 tests/run_contract_tests.py   # full pipeline, exit 0

fpc -Mobjfpc -Sh -Fu./src -Fu./generated -FU./examples/.build -FE./examples/.build \
  examples/example.pas
python3 tests/mock_server.py          # background; prints TOKULY_MOCK_URL=<url>
TOKULY_BASE_URL=<url> ./examples/.build/example   # exit 0
```

FPC used: `3.2.2+dfsg-9ubuntu1` (installed via apt for this run).
Build directories (`tests/.build`, `examples/.build`) were removed after
the final run; the runner recreates its own.

## Pass/fail status

`python3 tests/run_contract_tests.py` → exit 0, "all Pascal SDK checks passed":

| Step | Result |
| --- | --- |
| 1. regenerate + coverage vs `rpcs.json`/`api.json` | 12/12 PASS |
| 2. FPC compiles contract tests, 0 errors, 0 warnings | PASS |
| 3. mock-transport suite (no network) | RESULT pass=92 fail=0 |
| 4. live suite vs local mock server (real HTTP) | RESULT pass=111 fail=0 |
| 5. server-side recorded-request verification | 30/30 PASS |

Example run vs mock server: unary returns capabilities JSON, both stream
messages arrive incrementally, end event fires, `CheckHandle` raises
`ETokulyError(status=429, code=resource_exhausted, reason=RATE_LIMITED)`.
Bugs found and fixed during the run: status-as-number parsing, Timestamp
`kind="message"` + `typeName` form, and `OnHeaders` firing before
`ResponseStatusCode` (replaced with status-preserving error conversion).

## Coverage

- Services: 123/123 client classes in `tokulyservices.pas`
  (name clash `ClipService` disambiguated as `TLiveClipServiceClient` /
  `TNotesClipServiceClient`)
- RPCs: 1154/1154 wrappers (`CallUnary` x1150, `CallServerStreaming` x4);
  every path from `rpcs.json` present in `tokulycatalog.pas`
- Every RPC request/response type present in `descriptors.json`
  (3006 messages, 244 enums, sha `fe531241…cd7289` matches catalog/IR)
- Transports: unary + server-streaming (Connect JSON + envelope framing,
  incremental decode). No client/bidi streaming exists in the IR.
- Errors: Connect code/message/details, HTTP status, response metadata,
  `x-tokuly-error`, non-JSON raw bodies all preserved as `ETokulyError`.
- Contract: all 10 vectors in `sdk/contract/cases.json` covered
  (lowerCamelCase, nested, enum, repeated, int64-string, bytes-base64,
  Timestamp, oneof, Connect error, non-JSON error, stream success/end-error);
  each case request additionally passes strict descriptor validation.

## Limitations (Tier 2, documented in README)

- Dynamic SDK: requests/responses are protoJSON, not statically typed message
  classes (no maintained protobuf runtime for Pascal). Descriptor-driven
  `TTokulyDescriptorIndex.Validate` is the typed-safety substitute.
- Streaming is synchronous `of object` callbacks; no background threads.
- One `TTokulyClient` per thread (not thread-safe).
- Compressed envelopes rejected (SDK only sends `identity`).
