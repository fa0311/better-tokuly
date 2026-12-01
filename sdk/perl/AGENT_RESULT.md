# AGENT_RESULT.md — Perl SDK (issue #1278, Tier 2)

## Scope

Implemented the Perl SDK in `sdk/perl/` only. No files outside `sdk/perl/`
were touched (verified with `git status --porcelain -- sdk/perl/` showing
only the new `sdk/perl/` tree; no commits, pushes, or PRs made).

## What was built

- Hand-written core (core modules only, no CPAN deps):
  - `lib/Tokuly.pm` — top-level entry point / version (`0.1.0`)
  - `lib/Tokuly/Client.pm` — Connect JSON transport over `HTTP::Tiny`
    (unary `application/json`, streaming `application/connect+json`,
    `Connect-Protocol-Version: 1`, bearer token string-or-coderef,
    `X-Tokuly-Client`, `Connect-Timeout-Ms`, incremental envelope decode
    with `on_message`, `call` / `call_stream` / `call_stream_iter` / `service`)
  - `lib/Tokuly/Error.pm` — exception preserving HTTP status, Connect
    code/message/details, headers, `x-tokuly-error` reason, raw body,
    end-stream metadata
  - `lib/Tokuly/Service.pm` — base class (`call`/`call_stream`, `AUTOLOAD` +
    `can` for camelCase/PascalCase alias spellings)
  - `lib/Tokuly/Stream.pm` — buffered iterator over streamed messages
  - `lib/Tokuly/Validation.pm` — descriptor-driven structural request
    validation (unknown fields, kinds, repeated, maps, enums, int64, bytes,
    Timestamp, JSON booleans; unknown messages fail open)
- Generated (by `script/generate.pl`, reproducible, core modules only):
  - `lib/Tokuly/Catalog.pm` — all services/RPCs with paths, kinds,
    request/response types, descriptor SHA
  - `lib/Tokuly/Schema.pm` — all 3006 messages / 244 enums field metadata
  - `lib/Tokuly/Services/...` — 123 service classes, one `snake_case`
    method per RPC (streaming methods route to `call_stream`)
- `script/generate.pl` — reads `../catalog/rpcs.json` + `../ir/api.json`
  (never `.proto` text); asserts catalog/IR SHA agreement and per-service
  alias-spelling uniqueness
- Tests (no credentials, no network beyond localhost):
  - `t/lib/ContractMock.pm` — forked pure-Perl mock HTTP server driven by
    `sdk/contract/cases.json`; serves unary/ error/ non-JSON/ real Connect
    envelope streams; logs requests to a file for assertions
  - `t/contract.t` — 47 assertions over all 10 contract vectors
  - `t/catalog.t` — full surface check vs `rpcs.json` (~9.8k assertions)
  - `t/validation.t` — validator unit tests
- `examples/basic.pl`, `examples/streaming.pl` — runnable with no
  credentials (fall back to the local contract mock; `TOKULY_BASE_URL` /
  `TOKULY_ACCESS_TOKEN` select a real backend)
- `README.md` (Japanese + English), `Makefile.PL`, `cpanfile`

## Commands run (from repo root) and results

| Command | Result |
| --- | --- |
| `cd sdk/perl && perl script/generate.pl` | PASS — services: 123, methods: 1154, sha `fe531241…`, alias check ok |
| `prove -Ilib -It/lib t/` | PASS — 3 files, **9924 tests, all successful** |
| `perl Makefile.PL && make && make test` | PASS — same 9924 tests via `make test` |
| `perl examples/basic.pl` | PASS — caps/sign-in/error-reason demo against local mock |
| `perl examples/streaming.pl` | PASS — incremental frames, iterator replay, stream error demo |
| `perl -c` on all hand-written modules + generator | PASS (syntax OK) |

## Coverage

- `rpcs.json`: serviceCount 123 / methodCount 1154 (unary 1150, server_streaming 4).
- Generated SDK: 123 service classes, 1154 methods; `t/catalog.t` asserts
  every service loads, every RPC resolves in all three spellings
  (PascalCase/camelCase/snake_case), every path is
  `/fully.qualified.Service/Method`, and kinds match. 4 streaming RPCs:
  `LocationService/WatchFriendLocations`, `LocationService/WatchLiveShare`,
  `MediaService/WatchAsset`, `FriendService/DiscoverNearby` — all routed to
  `call_stream` and covered by contract tests (success + end-stream error).
- Descriptor SHA `fe531241b33992d7…` recorded in generated files and
  asserted against both `rpcs.json` and `api.json` in `t/catalog.t`.

## Limitations (documented in README)

- Tier 2 dynamic SDK: hashref-based protoJSON, no typed message classes and
  no Connect binary format — Perl has no maintained protobuf generator/runtime
  (`Google::ProtocolBuffers::Dynamic` etc. are not available as core/vendored).
- Structural validation only (`validate => 1`); server is authoritative.
- No compressed envelopes; no client/bidi streaming in the current API;
  synchronous I/O with whole-request timeout only.
- Node.js is unavailable in this environment, so the reference
  `mock-server.mjs` could not be executed; instead the Perl mock implements
  the same wire behavior, with envelope/end-stream/error-JSON framing
  verified against the vendored `@connectrpc/connect` sources
  (`envelope.js`, `end-stream.js`, `error-json.js`, `content-type.js`,
  `headers.js`, `version.js`).
