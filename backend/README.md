# Tokuly backend

Rust workspace. One binary (`tokuly`, crate `crates/server`) runs every role: `tokuly api`,
`tokuly realtime` (the WebSocket/WebTransport gateway), `tokuly worker` (events, timers and jobs), `tokuly media`
(the jobs that run FFmpeg or decode media, apart so that running out of memory stops nothing else;
[jobs](../docs/develop/backend/jobs.md)), `tokuly models` (loads the ML models and answers the API,
for the same reason; [models](../docs/develop/backend/cross-domain.md#models)), `tokuly migrate`, and `tokuly all` for all of them in one
process. The operator commands (`dead-letters`, `rekey`, `forget-replaced-keys`, `config`, `promote-admin`, …)
are listed by `tokuly --help`. `tokuly demo` is a client of the API, not a role: the demo simulator
(`crates/demo`).

## Layout

```
proto/tokuly/<domain>/v1/<domain>.proto   API contract (repo root), one package per domain
backend/migrations/NNNN_<domain>.sql      schema, one numbered range per domain
backend/crates/proto                      generated messages + Connect service traits, one Cargo feature per package
backend/crates/api-version                the version of the API (`proto/VERSION`) and which versions of clients are served
backend/crates/core                       shared foundation: database, cache, bus, events, jobs, model calls, realtime, egress, settings
backend/crates/testkit                    integration test harness
backend/crates/<domain>                   one crate per domain
backend/crates/server                     the binary; wires domains together
backend/crates/demo                       the demo simulator (`tokuly demo`)
```

Domains and their migration numbers. The binary serves all of them (`crates/server/src/app.rs`):

| crate | migration | depends on (crates) |
|---|---|---|
| core | 0001 | — |
| identity | 0100 | media |
| social | 0200 | identity |
| geo | 0300 | social, media, stamp, wallet |
| media | 0400 | — |
| stamp | 0500 | identity, media, wallet |
| chat | 0600 | social, stamp, media, polls, invites |
| notes | 0700 | social, stamp, media, emoji |
| video | 0800 | social, media, chat |
| live | 0900 | social, media, stamp, wallet, video |
| shorts | 1000 | social, media, video |
| engagement | 1100 | identity, social, media, stamp, emoji |
| notify | 1200 | identity |
| feed | 1300 | identity, social, geo, media |
| wallet | 1400 | identity |
| search | 1500 | identity, social |
| admin | 1600 | identity |
| emoji | 1700 | identity, media |
| ask | 1800 | social, media, stamp, wallet |
| quest | 1900 | social, wallet |
| plans | 2000 | social, media |
| school | 2100 | social, chat, invites |
| spaces | 2200 | social, chat, invites |
| community | 2300 | social, media, stamp, plans, invites |
| dev | 2400 | identity, wallet |
| moments | 2500 | social, media, stamp, chat |
| federation | 2600 | social, media |
| monetization | 2700 | wallet |
| polls | 2800 | — |
| invites | 2900 | identity, social |
| realtime | — | — |

A crate may only depend on crates listed for it (plus `core`, `proto`, `identity`). Everything else goes
through events, so the graph stays acyclic and domains stay replaceable. `tools/ci/domain-boundaries.py`
checks the dependencies against this table (keep its three-column format), and that no crate's SQL names a table of
another domain, the ones listed for it included
([the rule and its exceptions](../docs/develop/backend/database.md#other-domains-tables)).

Video encoding belongs to one place: `crates/media/src/process/encode.rs` chooses the encoder and its
arguments, and `tokuly_media::Ffmpeg` is the one wrapper that starts ffmpeg and ffprobe. A domain that cuts,
joins or encodes video gets it from `Media::ffmpeg()`; the same script fails when another crate's source names
a video encoder or starts ffmpeg itself.

What each domain does, and what it offers other domains, is in `docs/domains/<domain>.md`.

## API packages

`tokuly-proto` compiles only the proto packages a build asks for: every package is a Cargo feature of the
same name (`chat` is `proto/tokuly/chat`, `tokuly_proto::chat`), and nothing is on by default. A crate lists
the packages its code names, and in `[dev-dependencies]` the ones only its tests name; an unresolved import
of `tokuly_proto::chat` means the feature is missing from your `Cargo.toml`.

```toml
[dependencies]
tokuly-proto = { workspace = true, features = ["chat", "common", "media"] }

[dev-dependencies]
tokuly-proto = { workspace = true, features = ["social"] }
```

Each package is generated in a crate of its own (`crates/proto/packages/<package>`,
`tokuly-proto-<package>`) that depends on the crates of the packages it imports, so a `.proto` change
recompiles that package and the ones importing it, not the whole API. When a `.proto` starts importing
another package, add that package to its feature in `crates/proto/Cargo.toml` and to its crate's
dependencies. A new package needs a feature, its name in the `all` feature and a crate: copy one under
`packages/`. `cargo test -p tokuly-proto` and the quick checks compare all of it with `proto/tokuly`.

## Running

```sh
tools/dev/infra.sh install            # once: the service binaries
tools/dev/infra.sh up                 # Postgres, Valkey, NATS, RustFS, ClickHouse, Meilisearch, Mailpit, LiveKit
eval "$(tools/dev/infra.sh env)"      # TOKULY_* variables for that infrastructure
cd backend
cargo run -p tokuly-server -- all     # migrations + API + realtime gateway + workers
```

`buf` must be on `PATH`: every package crate's build runs `buf build`.

## Dependencies in tests and checks

`crates/unify` depends on the third-party crates with every feature any crate of the workspace turns on, and
the testkit depends on it. Without it `cargo test -p` of two crates resolves two sets of features and compiles
serde, tokio, sqlx and what builds on them twice, on every machine and in the shared cache. It is a development
dependency only: the server is built without it. After changing a dependency or its features, from
`backend/crates/unify` (`cargo install cargo-hakari --locked` once):

```sh
cargo hakari generate
```

Left out, nothing breaks; builds are shared less. `.config/hakari.toml` holds its settings.

## Testing

```sh
cargo test -p tokuly-<domain>         # needs the infrastructure and the env above
tools/ci/domain-boundaries.py         # the domain table against Cargo.toml, and whose tables SQL names (repo root)
tools/ci/test-modules.sh              # every test file is a module of its crate's one test program (repo root)
buf lint                              # repo root
```

How integration tests are written (the testkit, the shared database, what a run creates and removes):
[`docs/develop/testing.md`](../docs/develop/testing.md#backend).

## Read next

- [`docs/develop/backend/domain.md`](../docs/develop/backend/domain.md): the shape of a domain crate,
  handlers, errors, authorization, rate limits.
- [`docs/develop/backend/database.md`](../docs/develop/backend/database.md): PostgreSQL conventions and
  migrations, before and after a release.
- [`docs/develop/backend/cross-domain.md`](../docs/develop/backend/cross-domain.md): direct calls, events,
  generic topics, jobs, realtime pushes, egress.
- [`docs/develop/backend/settings.md`](../docs/develop/backend/settings.md): declaring a setting.
- [`docs/develop/proto.md`](../docs/develop/proto.md) and [`docs/develop/validation.md`](../docs/develop/validation.md):
  API conventions, comments and field rules.
- [`docs/develop/backend/checklist.md`](../docs/develop/backend/checklist.md): check your crate against it
  before opening a pull request.
