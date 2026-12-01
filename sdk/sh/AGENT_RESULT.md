# AGENT_RESULT — Tokuly sh SDK (issue #1279, Tier 3)

## What was built

POSIX-sh Tokuly SDK in `sdk/sh/` (Tier 3 transport/bindings: Connect JSON
over `curl` + `jq`, `python3` only for server-streaming envelope decode):

- `bin/tokuly` — CLI: `list-services`, `list-methods`, `describe`,
  `call`, `stream`, `version`; `--field k=v`, `--body/--body-file`,
  `--pretty`, `--header`, `--base-url/--token/--timeout/--platform`
- `lib/tokuly.sh` — sourceable library (`tokuly_call`, `tokuly_stream`,
  `tokuly_list_services`, `tokuly_list_methods`, `tokuly_describe`)
- `lib/decode_stream.py` — incremental Connect-envelope decoder
  (data frame → one compact JSON line, flushed per frame)
- `generated/rpcs.sh` — generated dispatch table for **123 services /
  1154 RPCs**, descriptor
  `fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289`
- `tools/generate.sh` — reproducible generator (python3 stdlib, reads only
  `sdk/catalog/rpcs.json`; byte-identical re-runs)
- `examples/example.sh`, `examples/stream.sh` — self-contained demos
  (bundled mock, no credentials)
- `tests/test.sh` (46 checks), `tests/mock_server.py` (stdlib-only mock of
  all 10 `sdk/contract/cases.json` vectors incl. real envelope framing)
- `README.md` (Japanese + English, tier/limitations documented)

## Commands run (all from `the repository root`)

| Command | Result |
| --- | --- |
| `sh sdk/sh/tools/generate.sh` | pass — `generated/rpcs.sh` (6448 lines); re-run sha256-identical (`bb3c4342…e8683f`) |
| `sh sdk/sh/tests/test.sh` | **pass 46 / fail 0** |
| `bash sdk/sh/tests/test.sh` | **pass 46 / fail 0** |
| `dash sdk/sh/tests/test.sh` | **pass 46 / fail 0** |
| `sh sdk/sh/examples/example.sh` | pass (exit 0) |
| `sh sdk/sh/examples/stream.sh` | pass (exit 0) |
| `sh -n` on all 5 shell files; `ast.parse` on both py files | pass |
| `git status` / `git diff` | no tracked files modified; only new `sdk/sh/` |

## Coverage

- Services/RPCs: **123/123, 1154/1154** reachable via generated catalog
  (verified in-test by counting `tokuly__method_list` output: 1154).
- Contract vectors: 10/10 — empty unary, bearer + `connect-protocol-version`
  + content-type headers, lowerCamelCase, nested + enum, Timestamp/repeated,
  int64-as-string, bytes-base64, oneof, Connect error
  (`resource_exhausted` + details + `x-tokuly-error` → `reason`), non-JSON
  502 gateway (`rawBody`), streaming success (2 msgs), streaming end error
  (`permission_denied`).
- Error preservation: `httpStatus`, `code`, `message`, `details`, `reason`
  (from `x-tokuly-error`), full lower-cased `headers` map, `rawBody` — unary
  and streaming end-frame alike.
- Incrementality proven: producer emits frame 1, sleeps 3 s, then frame 2 +
  end; the test asserts frame 1 is already on stdout after 1 s.

## Bugs found during development (all fixed, tests green)

1. `%d` inside a `%`-format string in `tools/generate.sh` → `%%d`.
2. Catalog loaded inside `$(…)` subshell was invisible to the caller, so
   streaming RPCs misdetected as unary → explicit `tokuly__load_catalog`
   in `tokuly_call`/`tokuly_stream` bodies.
3. `tokuly__emit_error` unset caller-owned `_tokuly_hdr` (shared POSIX
   namespace) → fatal under `set -u`, exit 2 → renamed to `_tokuly_ee_*`.
4. CLI ignored options after the subcommand (`--field` after `call S M`
   treated as body) → added `parse_call_args` for `call`/`stream`.
5. `BufferedReader.read(n)` blocks for n bytes/EOF on pipes → decoder uses
   `read1(65536)`; first frame now observable before stream end.
6. Mock sent duplicate `Content-Type` (case-sensitive setdefault) → fixed
   with case-insensitive check.

## Limitations (documented in README, Tier-3 appropriate)

- No protobuf generator/runtime for shell → untyped protoJSON object API;
  no field validation/defaults/oneof-exclusivity (server reports errors).
- Connect JSON only (`application/json`, `application/connect+json`);
  no Connect binary (`application/proto`).
- Compressed envelopes (flag 0x01) rejected as transport errors.
- No token-refresh rotation (caller updates `TOKULY_TOKEN`);
  cancellation = per-call `TOKULY_TIMEOUT` only.
- Client/bidi streaming: none in current protos; IR `kind` extension point
  noted for the future.
