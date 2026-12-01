# AGENT_RESULT — Elixir SDK (issue #1286, Tier 2)

## What was built (`sdk/elixir/` only)

Idiomatic zero-dependency Elixir SDK covering the full Tokuly API surface as a
Tier 2 generated dynamic SDK (no maintained static protobuf codegen exists for
Elixir, so messages are descriptor-driven plain maps, not typed structs).

Hand-written sources (`lib/`):

- `lib/tokuly.ex` — `Tokuly.new/1`, `call/5`, `call!/5`, `stream/5`, `stream!/5`
- `lib/tokuly/client.ex` — Connect JSON transport client (unary + server-streaming)
- `lib/tokuly/error.ex` — `Tokuly.Error` (http_status/code/message/details/headers/reason/raw_body, incl. `x-tokuly-error`)
- `lib/tokuly/json.ex` — vendored pure-Elixir JSON codec (no Hex deps)
- `lib/tokuly/proto_json.ex` — descriptor-driven normalize/validate (int64→string, bytes→base64, Timestamp, enum, nested, repeated/map, real-oneof conflicts)
- `lib/tokuly/stream.ex` — Connect envelope framing, lazy `frames/1`
- `lib/tokuly/transport.ex` — `:httpc` default adapter + injectable adapter contract
- `lib/tokuly/generator.ex` + `lib/mix/tasks/tokuly.generate.ex` — pure-Elixir generator + Mix task (reads `../catalog/rpcs.json` + `../ir/api.json`, never `.proto` text)

Generated + committed (`lib/tokuly/generated/`): `catalog.ex` (123 services / 1154 RPCs),
`descriptors.ex` (3006 messages / 244 enums), `services/*.ex` (123 service modules,
`Tokuly.Services.<Domain>.V1.<Service>` with `name/3` + `name!/3` per RPC).

Also: `mix.exs` (zero deps, `elixir: "~> 1.12"`), `.formatter.exs`, `.gitignore`,
`README.md` (JA+EN), `examples/*.exs` (2), `test/` (7 files).

## Commands run (all from `sdk/elixir/`, via `docker run ... elixir:1.17-otp-27-slim`)

Elixir was not installed in the sandbox (no sudo), so Docker image
`elixir:1.17-otp-27-slim` (Elixir 1.17.3 / OTP 27) was used with the repo mounted:

- `mix tokuly.generate` — PASS, wrote 125 files (123 service modules), sha `fe531241…`
- `mix tokuly.generate --check` — PASS ("generated SDK files are up to date")
- `mix format --check-formatted` — PASS
- `rm -rf _build; mix compile --warnings-as-errors` — PASS (134 files, no warnings)
- `mix test` — **PASS: 61 tests, 0 failures**
- `mix run examples/get_auth_capabilities.exs` — PASS (prints stubbed capabilities)
- `mix run examples/watch_friend_locations.exs` — PASS (prints 2 stubbed locations)

Docker wrapper used (read-only except `sdk/elixir`, run as uid 1000):

```bash
docker run --rm -u 1000:1000 -e HOME=/tmp -e MIX_HOME=/tmp/.mix -e HEX_HOME=/tmp/.hex \
  -v the repository root:/sdk -w /sdk/sdk/elixir \
  elixir:1.17-otp-27-slim mix test
```

No `git commit` / `push` / PR was made (per instructions). No files outside
`sdk/elixir/` were modified.

## Test coverage

- `contract_test.exs` — all 10 `sdk/contract/cases.json` vectors via in-process mock adapter: path, Connect headers (`content-type`, `connect-protocol-version`, bearer), lowerCamelCase bodies, nested message, enum, repeated, int64-as-string, bytes-as-base64, Timestamp, oneof, Connect error (code/message/details/reason), non-JSON gateway error, streaming success (2 data frames + end), streaming end-frame error.
- `catalog_test.exs` — 123 services / 1154 RPCs / 4 streaming RPCs (exact identities), Connect path shape, every service maps to a compiled module, every RPC reachable in proto/camel/snake forms, generated data matches committed `rpcs.json` (counts + sha) when present.
- `proto_json_test.exs`, `json_test.exs`, `stream_test.exs`, `client_test.exs` — normalization/validation, JSON round-trips/escapes/surrogates/errors, envelope framing/truncation/lazy decode, headers/token-provider/timeout/adapter/errors/bangs.
- `generator_test.exs` — pure generator on synthetic catalog/IR (incl. sha mismatch + snake collision errors) and `Code.string_to_quoted` validity of output.

## Limitations (documented in README)

- Connect JSON only; no binary protobuf format.
- Default `:httpc` adapter buffers the HTTP body; frame decoding itself is lazy (`Enumerable`). Injectable `:http_adapter` for true incremental reads.
- Dynamic maps, not typed structs (Tier 2 by design); descriptors cover all 3006 messages / 244 enums from the IR.
- Token refresh rotation belongs to the caller (0-arity provider fun supported).
- Minimum runtime claimed `~> 1.12` (only long-stable language features used); actually executed on Elixir 1.17.3 / OTP 27.
