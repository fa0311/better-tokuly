# Database

PostgreSQL 18 with PostGIS, one migration range per domain ([`backend/README.md`](../../../backend/README.md)).

## Conventions

- Primary keys `uuid PRIMARY KEY DEFAULT uuidv7()`; `timestamptz` everywhere; `created_at`/`updated_at` with
  the `set_updated_at()` trigger.
- Reference users with `REFERENCES users (id) ON DELETE CASCADE` (accounts are anonymized, not removed, so
  this fires only on hard cleanup). No foreign keys to tables of domains you do not depend on.
- Another domain's tables are off limits, also those of a domain you depend on: ask its API
  ([below](#other-domains-tables)).
- Queries are runtime-checked `sqlx::query_as::<_, Row>` / `query_scalar` with `#[derive(sqlx::FromRow)]`
  rows. Static SQL strings only; a query that must be assembled uses `sqlx::QueryBuilder` or
  `sqlx::AssertSqlSafe(format!(…))` with no user input in the string (bind everything).
- `citext` columns are selected as `col::text`.
- Structured values that mirror API messages (images, for example) are stored as proto JSON in `jsonb`. Give
  tables an `attrs jsonb NOT NULL DEFAULT '{}'` column where per-row extras are likely.
- Keyset pagination with `Page` (`page.fetch()` rows, `page.finish(&mut rows, key)`).
- No `NOTIFY` in a transaction that changes something, a trigger's included: such commits wait for each other's flush
  ([jobs](jobs.md#the-queue)).
- A multi-step change runs in one transaction (`core.db.begin()`), with its events emitted on the same
  transaction ([events](cross-domain.md#events)). Inside a transaction, read on the transaction, not the
  pool: holding one connection while waiting for another starves the pool under load.
- A Valkey command waits up to 10 seconds for its answer (`core/src/cache.rs`), as a query does for a connection.
  A call that can go on without the answer does not wait that long: it reads through `ReadThrough`, or puts a
  `tokio::time::timeout` of its own around the command and says what it does then.
- Constraints and triggers are not `DEFERRABLE`: the outbox numbers events under locks while a transaction commits,
  and a second deferred check could deadlock with them ([keys and order](cross-domain.md#keys-and-order)).

## Other domains' tables

A domain's SQL names its own tables. What it needs from another domain is a function there, named for the question
(`tokuly_identity::activity::signed_in`), that takes the caller's transaction where the answer or the change belongs
to it. `tools/ci/domain-boundaries.py` fails on anything else in a crate's source, the server's included; tests may
arrange and inspect what they like. Open to every domain are:

- **core's tables** (`outbox`, `feature_flags`, `content_takedowns`, …): core is the foundation all crates build on, not
  a domain.
- **What identity publishes for joins**, to read and never to write:

  | Relation | What it is for |
  |---|---|
  | `users` | names, status, deleted or banned, where a call per row would be wasteful |
  | `account_principals` | who answers for an account. The block check of every notification and every push joins it; two lookups first take 0.4 to 1 ms longer on a local database, more over a network |
  | `live_sessions` | the sessions that are signed in, for what is stored per session (push registrations, devices of secret talks). Asked separately it is one more round trip in every push delivery, and the sweeps of ended sessions would send every session ID |

  Nobody else adds indexes, functions or triggers on them.

**An ID that was stored before may be an erased person's.** Messages, posts and personas outlive the account behind
them and go on holding its ID. What is written anew from one of them and is about the person (a moderation case, a
report, a log entry, who is involved) writes `existing_account(id)` or `existing_accounts(ids)`: SQL functions of
identity (`tokuly_identity::existing` for code that needs the answer) that leave out accounts that are erased. Call them
in the statement that writes: an erasure waits for its transaction, and `identity.user.deleted`, on which every domain
takes the account out of what it keeps, comes after it. A check of its own before the statement misses an erasure in
between. `tools/ci/domain-boundaries.py` looks at tables only and does not see which SQL functions a domain calls: that
is for whoever reads the change.

A further relation is published only for a join that a call cannot replace, with the measurement here and its name in
the script's `PUBLISHED`. Prefer a view that says what a row means over the table behind it.

## Migrations

Plain SQL, no down migrations, numbered in the domain's range: `0600_chat.sql`, then
`0601_chat_<what>.sql`. Tests rebuild their database from the files on every run and list the files they
need by number (a test that lists `"0600"` gets `0601…` too). A number is used once (sqlx knows a migration
by it).

A file a stable release shipped is listed in `backend/migrations/frozen.sha384` and never changes: a server
test and every deployment's `tokuly migrate` refuse an edited one. A file on `main` that is not listed there
is not edited either ([`rules.md`](../../agents/rules.md#no-patchwork)): every development database has applied
it, and sqlx refuses to start on a changed or missing file. A mistake in it is corrected by a new file. The one
exception is a file that destroys what people wrote and is in no release: it is taken out, and the pull request
states the one statement that removes its record (`DELETE FROM _sqlx_migrations WHERE version = <n>`). Upgrades
from alpha and beta releases are not supported.

## After a release

A schema change is a new file in the domain's range, and it:

- applies after every released file on an upgrade but in number order on a fresh install: use only what
  lower-numbered files create (`tools/ci/migrations-upgrade.sh` checks both end the same, on the release's
  demo data);
- takes no long lock: an index is built with `CREATE INDEX CONCURRENTLY`, alone in a file that starts with
  `-- no-transaction`; a `NOT NULL` column comes with a `DEFAULT`; big rewrites and backfills go to a job;
- leaves the previous release's binary working on the new schema, because the API and the workers are
  replaced one after the other: add columns and tables, never rename them; drop a column one release after
  the code stopped using it (`tools/ci/previous-release.sh` checks this at every release).

Freezing the files is a release step ([`docs/agents/release.md`](../../agents/release.md#freezing-migrations)).
