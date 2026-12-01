# AGENT_RESULT — R SDK (sdk/r)

Tier 2 generated dynamic SDK for the Tokuly API, built only from the
protobuf FileDescriptorSet-derived sources (`sdk/ir/api.json`,
`sdk/catalog/rpcs.json`). Work confined to `sdk/r/`; no commits made.

## What was built

- Package `tokuly` 0.1.0: `R/client.R`, `R/errors.R`, `R/protojson.R`,
  `R/transport.R`, `R/streaming.R`, `R/ir.R`, `R/utils.R`
  + generated `R/generated_services.R` (registry + 123 `<domain>_<service>()`
  constructors) and `man/*.Rd` for every export.
- Generated data `inst/tokuly/ir.json` (2878 messages / 236 enums referenced
  transitively by RPCs; sha `fe531241b339…`).
- Connect JSON transport (unary `application/json`, streaming
  `application/connect+json`) via httr2 with httr fallback; injectable mock
  `http` transport for offline tests.
- `tokuly_error` condition preserving status / code / message / details /
  headers / `x-tokuly-error` reason / raw body.
- README.md (Japanese + English), `examples/basic.R` (runs offline),
  testthat suite + `tools/smoke_test.py` (no R needed).
- Regeneration: `python3 tools/generate.py` (stdlib only).

## Commands run (all from `sdk/r` unless noted) — pass/fail

| Command | Result |
|---|---|
| `python3 tools/generate.py` | PASS — `services=123 rpcs=1154 streaming=4 sha=fe531241b339` |
| `python3 tools/smoke_test.py` | PASS — 0 failures (registry/paths/names/types/sha/files/README) |
| `R CMD INSTALL -l <temporary R library> .` (R 4.1.2, jsonlite 1.7.3, httr 1.4.2, testthat 3.1.2) | PASS |
| `Rscript -e 'library(tokuly); testthat::test_dir("tests/testthat")'` | PASS — contract 34, coverage ~2300+, protojson 13, streaming 11 assertions, 0 failures |
| `Rscript examples/basic.R` | PASS — offline demo incl. error + streaming |
| `R CMD build` + `R CMD check --no-manual --no-vignettes` (with `_R_CHECK_FORCE_SUGGESTS_=false`) | PASS tests; final status **1 NOTE only** (`httr2` not installed in this container; SDK falls back to httr — documented) |

A note on `R CMD check`: contract/catalog-file-driven tests `skip()` when
`sdk/contract/cases.json` / `sdk/catalog/rpcs.json` are unreachable (check
sandbox), and run fully from a checkout. `R CMD check` therefore reports OK
on tests in both modes.

## Coverage

- Services: **123/123**, RPCs: **1154/1154** (unary 1150 + server-streaming 4),
  verified assertion-by-assertion against `sdk/catalog/rpcs.json` (path, kind,
  request/response types) plus an invoke-every-RPC sweep through service
  objects with a mock transport.
- Contract vectors covered: path/headers/token, lowerCamelCase, nested
  message, enum, repeated, int64-string, bytes-base64, Timestamp, oneof,
  Connect error (status/code/message/details/reason), non-JSON gateway error,
  streaming data/end frames, streaming end-frame error.

## Limitations (Tier 2, also in README)

- Connect JSON only; no Connect binary protobuf encode/decode (needs
  `RProtoBuf` + descriptors; binary frames raise an explicit error).
- Requests/responses are descriptor-validated named lists, not generated
  typed classes (no maintained protobuf codegen for R).
- `access_token` is fixed string or provider fn; no refresh/rotation.
- `google.protobuf.Timestamp` is the only well-known type referenced by the
  current RPC surface and is handled natively (POSIXct/RFC3339 ↔ RFC3339 `Z`).
- Transport needs httr2 (preferred) or httr at call time; jsonlite required.
