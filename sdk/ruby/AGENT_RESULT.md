# AGENT_RESULT — Ruby SDK (issue #1270)

## Scope kept

- Wrote ONLY inside `sdk/ruby/` (plus this file). No root/shared/other-language edits,
  no commits, no PRs. Other `sdk/*` directories untouched.

## What was built

Tier 1 typed Ruby SDK: `google-protobuf` message classes built from the
compiler-validated `sdk/ir/descriptors.bin` (vendored + sha256-verified),
123 generated per-service clients covering **1154/1154 RPCs**
(1150 unary + 4 server-streaming), Connect binary + Connect JSON transport
over stdlib `net/http`, incremental streaming decode, full Connect error
preservation (`code`/`message`/`details`/headers/`x-tokuly-error`/raw body).

Layout: `lib/tokuly.rb`, `lib/tokuly/{version,errors,descriptors,messages,
envelope,transport,service_client,client}.rb`,
`lib/tokuly/generated/{descriptors.bin,metadata.rb,services_registry.rb,
services/*.rb (123 files)}`, `codegen/generate.rb`, `test/{contract,
coverage,transport}_test.rb + support/contract_mock.rb`,
`examples/basic.rb`, `README.md` (JA+EN), `tokuly.gemspec/Gemfile/Rakefile`.

## Commands run (from the repository root) and results

| Command | Result |
|---|---|
| `cd sdk/ruby && ruby codegen/generate.rb` | PASS — `generated 123 services (1150 unary, 4 server-streaming RPCs)`, sha `fe531241…cd7289` |
| `ruby -Ilib -Itest test/contract_test.rb` (seed 42) | PASS — 25 runs, 97 assertions, 0 failures, 0 errors (all 10 `contract/cases.json` vectors × binary/JSON modes) |
| `ruby -Ilib -Itest test/coverage_test.rb` | PASS — 7 runs, 6155 assertions, 0 failures, 0 errors (counts vs `catalog/rpcs.json`, every method/metadata/type, 4 streaming RPCs) |
| `ruby -Ilib -Itest test/transport_test.rb` | PASS — 10 runs, 35 assertions, 0 failures, 0 errors (envelope codec, error mapping, coercion, timeouts) |
| `rake test` | PASS — **42 runs, 6287 assertions, 0 failures, 0 errors, 0 skips** |
| `ruby -Ilib examples/basic.rb` | PASS — offline demo (unary/streaming/errors) prints expected output, exit 0 |
| `ruby -w -Ilib -e 'require "tokuly"'` | PASS — no warnings |
| codegen run twice + `md5sum` diff | PASS — byte-identical (`REPRODUCIBLE`) |

Environment: Ruby 3.0.2, `google-protobuf` user-installed (verified with both
4.30.2 and 3.25.1; suite run above used 4.30.2), `gem install google-protobuf`
is the only install step. No Node.js in this environment, so the TypeScript
reference mock could not be executed; instead `test/support/contract_mock.rb`
is a pure-Ruby WEBrick mock driven by the same `sdk/contract/cases.json`
vectors + `sdk/catalog/rpcs.json` types, speaking real Connect framing
(unary json/proto, `connect+json`/`connect+proto` envelopes, error frames,
non-JSON gateway case, request recording incl. header assertions).

## Bugs found while building (fixed)

1. `google-protobuf` dynamic-pool quirk: decoding a message whose submessage
   class was never materialized yields unreadable submessage fields
   (`TypeError: wrong argument type nil (expected Descriptor)`; `inspect`
   could even segfault). Fix: `Descriptors` eagerly materializes all ~3074
   message classes at load, like generated `_pb.rb` files do.
2. Ruby 3.0 syntax: `**fields` must be last — generated methods use
   `(request = nil, headers: nil, timeout: nil, **fields)`.
3. WEBrick shutdown race: closing a server that never served a request hung
   `join` (shutdown pipe not yet created). Fix: `Server.new` waits for
   `:Running` status; `close` joins with timeout + kill fallback.

## Limitations

- Synchronous blocking I/O only (stdlib `net/http`); no async runtime.
- No client/bidi streaming: none exists in the current protos (all 4
  non-unary RPCs are server-streaming); transport is structured so the IR
  `kind` field can guide future extension.
- Shares the global `DescriptorPool.generated_pool` (same as `grpc` gem);
  load-order caveats documented in README.
- Per-call `headers:`/`timeout:` kwargs are reserved (no current proto field
  collides; Hash/message form remains available if one ever does).
- Ruby >= 3.0 required; `google-protobuf` native gem must be installed
  (`gem install google-protobuf`).
