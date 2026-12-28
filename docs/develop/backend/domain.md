# Writing a domain

A domain is one crate under `backend/crates/<domain>`, one proto package and one migration range
([`backend/README.md`](../../../backend/README.md)). Stay inside it: other domains are reached through
[direct calls or events](cross-domain.md), never by editing their code or tables.

## Shape

```rust
pub struct Chat(Arc<ChatInner>);            // cheap Clone, Deref to inner
impl Chat {
    pub fn new(core: Core, identity: Identity, cfg: ChatConfig) -> anyhow::Result<Self>;   // declares its jobs, resolvers, exporters
    pub fn register(&self, router: connectrpc::Router) -> connectrpc::Router;   // add every service
    pub fn spawn_workers(&self);            // event consumers, timers (worker processes only)
}
```

Settings are a `#[derive(clap::Args)]` struct the server flattens into its command line
([settings](settings.md)).

The server wires a domain in `crates/server/src/app.rs`: its config in `DomainConfigs`, construction in
`Domains::new` (in dependency order; before `Engagement` when it registers a subject resolver), `register`,
`spawn_workers`, and plain HTTP routes in `api_router` when it has any. What a domain needs from one it must
not depend on is a small trait of its own that `crates/server/src/bridges.rs` implements.

Every new RPC gets a line in `crates/core/src/api_access.rs`: the scope an API token needs to call it, and
whether a caller without an account may (`Anyone`) or not (`SignedIn`, refused before the request is read).
What is only for staff is `StaffChange` ([changes of staff](#changes-of-staff)), `StaffLook`
([reads of staff](#reads-of-staff)) or `Staff`; `ctx.require_role` fails in any other RPC.
`Suspended` is for the few calls a suspended account can make with its appeal token
([admin](../../domains/admin.md#behaviour)).
The table fails closed, an RPC missing from it cannot be called with a token, and a test in `tokuly-dev`
fails without the line.

## Changes of staff

An RPC with which staff change something is `StaffChange` in the table and writes the entry of the audit log in the
transaction of the change:

```rust
let staff = self.core.staff_changes.by(&ctx, "moderator")?;
let mut tx = self.core.db.begin().await?;
// …
staff.record(&mut tx, Change::to(ChangeKind::EmojiDeleted, "emoji", emoji.id).of(emoji.author_id)).await?;
tx.commit().await?;
```

A new kind is a line in `kinds!` (`crates/core/src/staff_changes.rs`), its place in `ACTIONS` of the audit screen
(`apps/web/src/features/admin/audit/audit-screen.tsx`) and its label (`apps/web/src/i18n/*/admin.ts`). `of` names
the account it affects; no entry has a secret or what a person wrote. Where nothing changed (all was already as
asked, or the answer only asks for a confirmation), the handler calls `staff.nothing_changed()`. `RequestChecks`
answers `INTERNAL` where a call succeeded and did neither, and `crates/server/src/staff_changes.rs` calls each of
these RPCs once: a new one needs its step there. Inside the admin domain the same is done with `Audit::by(&staff,
…)`.

## Reads of staff

An RPC that shows staff what one person keeps to themselves is `StaffLook` in the table and records it, after what may
refuse the call and before what it shows, with no transaction open:

```rust
let staff = ctx.require_role("moderator")?;
self.core.staff_looks.record(&ctx, Look::at_person(LookKind::Wallet, user_id)).await?;
```

A new kind of look is a line in `kinds!` (`crates/core/src/staff_looks.rs`) and its label in the audit screen
(`apps/web/src/i18n/*/admin.ts`). An answer that is a look at several people takes `record_each`; a list of many leaves
out what would be one instead. An RPC that is a look only when its list is narrowed to one person calls
`staff_looks::at_nobody(&ctx)` otherwise. Every other read for staff is `Staff`. `RequestChecks` answers `INTERNAL`
instead of giving out an answer of a `StaffLook` RPC that did neither, so its first test fails. What is recorded and
when it is one entry: [admin](../../domains/admin.md#behaviour).

On an RPC for everybody, where the role lets a moderator into what others may not read, nothing can ask whether the
caller is one. The domain takes a `SiteRole` and opens with it, after every other reason to let them in has failed:

```rust
let role = self.core.staff_looks.role_of(&ctx)?;
let opened = role.open(Look::at_community(LookKind::Community, id)).await?.ok_or_else(not_a_member)?;
```

`open` writes the entry and then hands out an `OpenedByRole`, the only proof there is that the role opened something; make
the function that shows it take one. `open_found` is for what a query has to find first. A subject resolver answers
`resolve` without a role and `resolve_for_staff` with the one it is given; `Subjects::resolve_asked_for` is for the RPCs
that pass a caller's role on.

## Handlers

```rust
use tokuly_core::prelude::*;        // Core, AppError, AppResult, handle, ok, bail!, ensure!, parse_id, ts, Page, Uuid, CtxExt…

#[protovalidate_buffa::connect_impl]     // checks the request's buf.validate rules first
impl ChatService for Chat {
    async fn get_thing(&self, ctx: RequestContext, request: ServiceRequest<'_, GetThingRequest>) -> ServiceResult<GetThingResponse> {
        handle(async {
            let user_id = ctx.user_id()?;                       // ctx.maybe_user_id()? for public RPCs
            let thing_id = parse_id(request.thing_id)?;
            ensure!(self.can_see(user_id, thing_id).await?, not_found, "THING_NOT_FOUND", "thing not found");
            ok(GetThingResponse { thing: self.load(thing_id).await?.into(), ..Default::default() })
        })
        .await
    }
}
```

- A service of a package with `buf.validate` rules carries `#[protovalidate_buffa::connect_impl]`
  (`tokuly-proto`'s tests check it); its handlers see only requests that meet the rules
  ([validation](../validation.md)).
- Wrap the body in `handle(async { … }).await` and end with `ok(…)`: inside it `?` works on `sqlx`, cache,
  bus and any other error.
- `request` derefs to a zero-copy view (`&str`, `Option<&str>`, `MessageFieldView`, `RepeatedView`). For
  nested messages, oneofs or owned data, `request.to_owned_message()`.
- `MessageField<T>`: build with `value.into()`, read with `.as_option()`. Enums: `Kind::KIND_A.into()`, read
  with `.as_known()`. End struct literals with `..Default::default()`.

## Errors

`AppError::{invalid, not_found, already_exists, denied, unauthenticated, precondition, rate_limited,
unavailable, unimplemented}(REASON, message)`, or `bail!(kind, "REASON", "text {x}")` and
`ensure!(cond, kind, "REASON", "text")`. The reason reaches the client in `x-tokuly-error` and is listed in
the RPC's proto comment ([proto](../proto.md)). Do not tell somebody that a private thing
exists when they may not see it (`not_found`). Otherwise give the specific reason: a person needs to know why
something did not work, and two errors are not made alike to hide an ordinary state.

## Authorization

Authorization lives in the domain, never in clients. Check ownership on every mutation and visibility on
every read. Product-wide rules (age, third parties, bots) are in [`docs/product.md`](../../product.md#rules).

## Rate limits

Rate-limit anything one account can repeat to hurt others or the server:
`core.cache.rate_limit(limits::NOTES_POST, user_id, max, window).await?`. Each limit is an entry of
`core/src/limits/list.rs`, under one of two kinds that say what happens while Valkey cannot count: `refuses` for what
protects an account, money or somebody else's server (outbound calls), `lets_through` for everything else. Nothing at
the call decides it again; a limit `rate_limit` cannot express counts through `Cache::counted`. It is decided for each
call, with no circuit breaker: what lets through waits half a second for the count (the overall limits 50 ms), what
refuses as long as any command. For per-address limits use `ctx.client().ip`: the
TCP peer, or the client named in `X-Forwarded-For` when the peer is a trusted proxy
(`tokuly_core::proxies`). The auth middleware also counts every RPC per account, address and IPv6 /48
(`tokuly_core::request_limits`): a floor, not a replacement for your own limit. `TOKULY_RATE_LIMITS=false`
switches all of them off for browser and load tests.

## Days in a time zone

Which day an instant is, when a day begins or ends, and which instant a time on someone's clocks is come from
`tokuly_core::calendar`, never from `chrono-tz`'s own conversions (`with_timezone`, `from_local_datetime`: their
rules are older) and never from SQL's `date_trunc` in a zone (it takes the second of two midnights). The module
decides once what a skipped and a repeated midnight mean. The domain decides whose zone counts, and what a stored
name that is no zone falls back to. `(at AT TIME ZONE zone)::date` in SQL is fine for grouping by date.

## Text from the server

Text the server writes for people (notification titles, activity summaries, notices) is given in Japanese
and English: `Localized::new(ja, en)`.

Which of the two is decided in one place (`tokuly_core::language`), never in a handler:

| Who reads it | The language |
|---|---|
| whoever sent the request | `Core::reply_language(&ctx)`: the one the app is in (`Accept-Language`, which both apps send), so that it fits the sentences around it; the account's when the request names none; Japanese for nobody |
| who asked nothing: a push, a mail, words that are stored | `Core::account_language(user_id)` |
| connected apps, told in realtime | both, and each app shows its own: one event goes to all of a person's apps, which may be in different languages, and none of them asked. A `LocalizedText` beside the entry or in it (`NotificationReceived`, wallet `BalanceChanged`, the area on a friend's pin, a region's name), or the whole entry twice where many of its words differ (feed `Happened`). A list that such events keep up to date carries the same field |

A request with a field for the language (`ReverseGeocode`, `TranslateMessage`) says there what an empty one means.

## Libraries first

If a maintained library does it, use it, however thin the feature, unless it is unsuitable (hard to use,
unmaintained, too heavy, wrong licence); say why in the pull request. Search before building, and replace
hand-written code a library covers. Dependencies stay within the licence allow-list (`backend/deny.toml`,
`pnpm audit` in the weekly audit workflow).

Anything a published standard defines (RFC, W3C, WHATWG, Unicode, ISO, IANA registries…) is never
implemented by hand, because hand-written code cannot be shown correct on every edge case: use a library,
even one that duplicates a dependency or needs adapting. Where none exists, the code runs the standard's
official test vectors or conformance suite in CI, and the pull request says so.
