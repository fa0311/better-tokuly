# dev — 開発者プラットフォーム

Crate `tokuly-dev`, migrations `2400`–`2422` (`2400_dev.sql`, `2401_dev_mini_apps.sql`, OAuth store and consent
tables, `2406` the bot's owner moved onto its account, `2407` webhook attempts as jobs, `2408` developer mode,
`2409` the mini app store, `2410` adults-only mini apps, `2411` staff's decisions on mini apps, `2412` a mini app's consents beside the consent screen's, and which of them a token is from, `2413` webhook attempts as jobs only, `2414` payments to an application's owner, `2415` their trials, `2416` where they lead back to, `2417` whose a webhook is, `2418` where webhooks go and whether it is proved, `2419` the commands of mini apps, `2420`–`2422` a mini app that ends for everybody at once, `2423` the same for a deleted application and for those an adults-only mini app is no longer for), API `tokuly.dev.v1` (`TokenService`, `AppService`, `AuthorizationService`, `BotService`, `WebhookService`,
`ReferenceService`, `UsageService`, `MiniAppService`, `MiniAppReviewService`, `AppPaymentService`). Depends on `identity`
and `wallet`.

The whole API is open to the people who use it: personal access tokens, OAuth 2.1 applications (authorization code
with PKCE; device code for CLIs) with a consent screen, bots, signed webhooks, an API reference generated from the
proto files and served by the server, per-token usage statistics, and mini apps (an application's web page opened
inside Tokuly: [mini apps](../develop/miniapps.md)).

## Behaviour

**How a token authenticates.** `Authorization: Bearer tkl_…` goes through the core auth middleware
(`tokuly_core::api_tokens`) to this crate's verifier (Valkey, then PostgreSQL), then a per-credential rate limit and
the scope check of the RPC, and the handler sees an `AuthContext` with the account's ID, no roles and the token.

- Secrets are `tkl_<kind>_<body><checksum>`: `pat` personal access token, `bot` bot token, `cs` client secret; OAuth
  credentials (`oat`, `ort`, `oac`, `odc`) carry the `oauth-as` credential. Only a keyed hash is stored (OAuth records
  sealed). A webhook's signing secret has the standard's form (`whsec_…`) and is stored encrypted.
- **Scopes** are `<domain>:<power>`. The powers are `read`, `write` (which includes `read`), and one with a name of its
  own where writing leaves something out (`live:broadcast`, `live:manage`, `dev:apps`), which includes nothing and is included in nothing: an
  application asks for each beside the others. What each RPC needs is listed RPC by RPC in
  `tokuly_core::api_access`; an RPC not listed cannot be called with a token (`TOKEN_NOT_ALLOWED`), and a test walks
  the descriptor set and fails for any RPC without a line. The catalogue with the wording shown to people is
  `tokuly_dev::scopes`; it offers exactly the scopes some listed RPC needs, and says of each whether a bot's token may
  hold it.
- **A scope's words are a promise.** They are never widened, neither to take back something they exclude nor to add what
  they do not cover: an RPC opens under a scope only when that scope's words already say what it does, and otherwise
  under a new scope, asked for like any other. Consents name scopes, not a version of their words, so a wider scope would
  give every application that holds it something nobody was asked about. Two exceptions were decided, both
  for `wallet:write`: its words came to name a mission's reward, which the scope had opened before without saying so, and the
  coins in a drop ([gifts](geo.md#a-gift-in-a-drop)). Who had agreed to it is not asked again.
- **Second scopes.** What carries location (map stories, the activity feed, `GetProfile`, nearby discovery) also needs
  `geo:read`; the notification inbox also `chat:read` and `geo:read`; whatever spends coins also `wallet:write`;
  `ListFriendStreams` and `ListTogether` also `social:read`, and `ListTogether` shows a token the voice rooms of groups,
  study rooms, watch parties and group calls only with `chat:read`, `school:read`, `video:read` and `chat:read`;
  `ListFriendsPlaying` also `identity:read`, as the profile that shows the same song; the voice room of a group, whose
  name and people the group's is, also `chat:read`, as does starting a watch party or a study room from a group.
- **Either scope.** Leaving a space or a group's room takes `spaces:write` or `spaces:join`: whoever may enter may leave. The
  reference says that one is enough.
- **Own tokens only** (`OWN_TOKEN_REQUIRED`) is what an application cannot do for the person who allowed it, though a
  personal or bot token with the scope can: having the host of a webhook proved.
- **What a developer runs** takes `dev:apps`, one scope for all of it, for their own scripts and for an application they
  allow it, such as a deploy tool or a CI service. It reads their applications, their bots and the review of their mini
  apps, changes a bot's profile, switches a bot off and on, and changes and submits a manifest
  ([example](../develop/miniapps.md#from-a-script)). A bot's token may hold it and finds nothing: a bot owns no application
  and no bot. A changed manifest reaches other people only through the review. Nothing stands between a changed redirect
  URI and the codes of everybody who uses the application, so that stays with the session, as do creating, deleting and
  handing over, whatever answers with a secret, and who uses an application (`ListAppUsers`).
- **Session only** (`SESSION_REQUIRED`) is what a leaked token must never do, or what only the person decides:
  obtaining or minting a credential (signing in, passwords, devices; the audio of a call is handed to a token with
  `chat:write`, that of a space to one with `spaces:join` and of a group's room with `chat:read` besides, a stream key to one with `live:broadcast`, the
  address of an overlay to one with `live:manage`), consent (to an application, an AI, training), the account itself (its
  age, export, deletion, move), money in or out, SOS, secret
  talks, showing friends [imported location history](geo.md), credentials and ownership of applications and bots (webhooks a token sets up for
  itself, [below](#webhooks)), revealing
  an anonymous author, and everything staff. Which RPCs those are is said once, in the table; the
  reference shows it for every RPC (`ReferenceService`, the web's `/docs/api`), so no document lists them.
- **Any token** reads what everybody reads without an account and no scope covers: the update log, an application's
  public card, the scope catalogues, the reference. It also reads the mini app store, which takes an account and is
  [the same for every token](../develop/miniapps.md#cards-and-the-store): nothing in it tells what the person allowed or
  opened, or their age.
- No token is handed a playback token for a restricted stream. `live:read` and `spaces:read` show who is inside and are
  marked sensitive.
- **What was handed out ends with the access**: a stream key, the address of an overlay, a webhook ([where an access ends](#where-an-access-ends)).
- **What an application asks for bounds what its tokens hold.** A scope it stops asking for, at its registration or in its
  mini app's manifest, is held by none of its tokens from then on, those issued before included. What a person allowed on the consent screen keeps it; a
  mini app that asks for it again asks each person anew ([below](#where-an-access-ends)).
- **Caching and revocation.** A verdict on a token is kept briefly (`dev:tok:<hash>`, `tokuly_core::cache::ReadThrough`);
  revocation, bans and password changes noticed through events, bot switches and application takedowns have it
  forgotten, so they apply to the next request. What changes for everybody who allowed an application forgets one value of the
  application (`dev:app:<id>`), which every answer about its tokens names (`Dev::forget_app`). While Valkey does not answer, tokens are judged against the database.
  What an event brings takes effect when it arrives, at the latest when the entry expires, within a minute. A streaming
  response is cut off when its token is revoked or expires (re-verified periodically).
- **Refusals.** A token is refused while the account it acts as, or the person who made it, is suspended. While the
  application is disabled or its owner is suspended, under the minimum age or held until it confirms its address, an
  OAuth token is refused with `permission_denied` / `APP_SUSPENDED`, whichever it is: nothing is revoked and it works
  again once that ends, so it is not `unauthenticated`, which clients take for the end of a token. Where the server asks
  for a confirmed address first ([identity](identity.md)), a token of an account that has none is refused with
  `permission_denied` / `EMAIL_UNVERIFIED`, as the account's sessions are; a bot goes by its owner. To everyone but its
  owner such an application does not exist (`CLIENT_NOT_FOUND`, `APP_NOT_FOUND`, `invalid_client`). Whatever may be used
  once (authorization code, device approval, refresh token) is taken in one atomic step, and answers do not distinguish
  an unknown secret from an expired, spent or foreign one.
- Per-account counts of tokens, applications, bots and webhooks are enforced under an advisory lock on the inserting
  transaction. Requests made with tokens also follow `TOKULY_RATE_LIMITS` (switching it off switches the per-token
  limit off).

**What an owner sees of the people.** How many use the application, and each as the ID that person has for it
(`Dev::app_user_id`: the one mini apps, token introspection and payments give), with what they allowed and when. No
name, no handle, no way to the account. This holds for the list (`ListAppUsers`), the payments, the webhooks
(`app_payment.*`), the owner's side of the wallet and the export; usage (`GetUsage`) is of all people together, and
authorizations given or withdrawn are told to no owner. Who somebody is reaches a developer only through the application
the person allowed it: a mini app's `profile` gives the name and picture, and a token with any API scope says whose
account it is (`GetCurrentToken`: Tokuly's ID, name and handle;
[mini apps](../develop/miniapps.md#security-model)), which the consent screen, the device page and the mini app's sheet
say in one sentence. An application without a mini app meets the ID of its own only in its payments.

### Coins a token brings in

Spending takes `wallet:write`; collecting coins for the person takes a scope whose words name those coins, or the call
is session only. Every way a call ends in more coins for the token's account:

- `ClaimDailyBonus`: `wallet:write` names it.
- `ClaimMission`: `wallet:write` names it, and `quest:write` says that it takes both. Without either an application can
  show what is claimable (`ListMissions`, `quest:read`).
- `OpenDrop` of a drop that still has coins for the person: `wallet:write` names it, and `geo:write` says that it takes both.
- The reward of a round of compliment polls (`Vote`) and the coins of a new level: nothing collects them. The server owes
  them for what the person's scopes do name (voting, posting, a chat) and pays them by itself, now or from a worker.
  `ListMissions`, `GetProgress` and `GetRound` pay what was owed before and decide nothing.
- A refund (`RefundAppPayment` to who paid; a pack, a streak or a live gift that could not be delivered) returns coins that
  were spent.
- Impression earnings ([monetization](monetization.md), off by default): a timer pays them for what other people viewed. No
  call collects them.
- Buying coins, and taking back a payout request: session only.

### Webhooks

The catalogue is `tokuly_dev::webhooks::EVENT_TYPES` (notifications, friends, chat, map alerts, channels, notes, comments, reactions, wallet balance, account updates, `ping`); each type names its source topic
or notification kind and the scopes that reading the same through the API takes.

A webhook belongs to its **holder** (`dev_webhook_holders`), which is whoever made it:

| Made with | Holder | Is told of | Ends with |
|---|---|---|---|
| a session | the account, or a bot of its owner (`bot_id`) | every event type it subscribes to | the account, the bot, the bot's hand-over |
| an application's token | what the person allowed the application (the consent) | events whose scopes the consent holds and the application still asks for | the consent: withdrawn, the application deleted, or anything else that ends a consent ([mini apps](../develop/miniapps.md#scopes-and-consent)); the loss of `dev:write`; a replayed refresh token |
| a personal or bot token | the token | events whose scopes the token holds | the token: revoked, run out, or dead with its password, owner or bot |

- **Each holder sees and changes only its own**: for an application or a token no webhook of the account, of another
  application or of another token exists (`WEBHOOK_NOT_FOUND`), and a session manages the account's own only. Setting up
  and changing takes `dev:write`, looking `dev:read`; subscribing, and reading or replaying a delivery, also takes the
  scopes of the event type (`INSUFFICIENT_SCOPE`).
- **What a credential's webhook is told is what the credential could read at that moment** (`Dev::hears`, by the same
  verdict its requests get), asked when an event comes in and again before every attempt. A scope taken away stops
  its events, those already waiting too (settled as failed, "not sent"); a suspended application or person is told
  nothing meanwhile. A request that is on its way when the person withdraws arrives; nothing is sent after it.
- **Without `dev:write` nothing is sent**, whatever other scopes are left: the same verdict is asked for it. When an
  application stops asking for it, at its registration or in its mini app's manifest, the webhooks go in the
  transaction of that change, and a token from before sets up no more (`INSUFFICIENT_SCOPE`). A personal or bot token
  keeps the scopes it was made with. What a credential loses by a rule of Tokuly's own the hourly housekeeping
  removes. An account's own webhook needs no scope.
- **A refresh token or a code used a second time** is in two hands, so the consent's webhooks go with the family of
  tokens, in one transaction (the page of a public mini app holds a token of no family: with that token). The consent stays: with a new token the application sets them up again. A token the
  application itself gives back (`/oauth/revoke`) leaves them.
- **A webhook is made while its credential is held** (the application, the consent and the access token, or the
  token; `core.api_tokens.hold`): whatever ends or narrows it at the same moment finds the webhook, or the request is
  refused.
- **The person sees** an application's webhooks under the application in `/developers/authorized`, and a token's or
  bot token's on its card: the host, what is sent, whether it runs (`HeldWebhook`). The full address is the maker's: it
  may carry a secret. Their data export names the maker of each.
- `tokuly sessions revoke-all` leaves the consents and, once the old tokens are gone, deletes every webhook an
  application made: the token that made one may be the leaked one, and a webhook does not say which it was.
- A delivery goes to the webhook's current URL, so a corrected address receives what was waiting.

Deliveries follow [Standard Webhooks](https://github.com/standard-webhooks/standard-webhooks/blob/main/spec/standard-webhooks.md)
1.0.0, signed by its Rust library (`standardwebhooks`):

- A delivery is `POST <url>` with `{ id, type, timestamp, data }`; for a domain event `data` is its payload as documented
  by the emitting domain, for a notification it is the request (kind, actor, title and body in both languages, path,
  image, subject, data); one that says where somebody was (a check-in's) comes without the place, since a delivery is
  kept, listed and repeated without asking again who may know it ([geo](geo.md#check-ins)). Notifications are taken **before** notify applies the recipient's mutes and category
  switches: a webhook hears every notification addressed to its account, but for those about something kept from it
  ([for adults only](../develop/backend/cross-domain.md#content-for-adults-only)).
- Headers: `webhook-id` (the delivery, or the one it replays: the same for every attempt; not the event's `id`, since one
  event can be two messages of different types), `webhook-timestamp` (of the attempt), `webhook-signature`
  (`v1,<base64>`, two while a rotated secret overlaps) and `User-Agent: Tokuly-Webhooks/1.0`. A receiver checks them with
  the library of its language.
- A secret is `whsec_` and 48 random bytes in base64. One from before Tokuly followed the standard (`tkl_whs_…`) still
  signs, its characters being the key: written as `whsec_` and the base64 of the whole old secret, every library takes
  it; or rotate it.
- Any 2xx in time is success; redirects are failures and never followed. A failed attempt is retried with a
  fourfold-growing pause (up to a tenth more by chance, so that what failed together does not return together), or
  after the time `Retry-After` names if that is longer, up to a day, up to a maximum number of attempts. A webhook
  whose recent attempts all failed over a long enough time is disabled, and one that answers `410` at once: waiting
  deliveries are settled as failed and its owner notified, exactly once. An application is not notified; it reads the
  state of its webhook (`GetWebhook`).
- Deliveries come in no particular order (several go to one endpoint at a time, and a retried one comes after newer
  ones), and one may arrive twice. Receivers go by `timestamp` for the order and `webhook-id` for what they have seen.
- Only `https` URLs, connected to an address verified public when resolved (no loopback, private, link-local, CGNAT,
  multicast or reserved ranges), without proxy.
- **How much goes to one host** is counted per minute for its registered name (`Host::registrable`: every spelling,
  port and subdomain of `example.com` is one; each customer of a service on the Public Suffix List is their own, and so is an IP address), in
  Valkey, per person (`TOKULY_DEV_WEBHOOK_RATE_PER_MINUTE`; their bots' webhooks and those of the applications they use
  included). There is one function that sends anything to the address of a webhook (`Dev::post`): first attempts,
  retries, replays and pings count here, challenges in budgets of their own (below).
- **An operator can add a budget per host** for everybody on the server together
  (`TOKULY_DEV_WEBHOOK_HOST_RATE_PER_MINUTE`; 0, the default, is none), towards hosts that are not proved: then nobody
  aims Tokuly at somebody else's server with many people either. It is off because most services that take webhooks (an
  automation service, the incoming hook of a chat) cannot answer a challenge, and everybody who sends to one would wait
  for everybody else. A request takes its place in both budgets or in neither. `Webhook.unproved_hosts_limited` and
  `AppWebhookHost.unproved_hosts_limited` say whether there is one: without it a proof changes nothing, so the console
  offers the check, calls no host unconfirmed and says that webhooks arrive without it.
- What finds a budget used up is not sent and not lost: the attempt is in the log with its reason
  (`DeliveryAttempt.over_budget`), counts towards the attempts a delivery gets and is followed by the usual pause, but
  says nothing against the endpoint (no `consecutive_failures`, never disabled for it). A ping is one try, and fails.
  While Valkey cannot count, nothing is sent, and the job of the delivery tries again.
- **A host proves that it wants webhooks** by the
  [endpoint verification](https://github.com/standard-webhooks/standard-webhooks/blob/main/spec/extensions/endpoint-verification.md)
  of Standard Webhooks: a signed `POST` with a random `webhook-challenge`, answered 2xx with a
  `webhook-challenge-response` made with the signing secret of that webhook (either one during a rotation). The body is
  that of a ping. The specification holds back every event until then; here they flow, within the budget per host where
  there is one. A proof given while there is none counts once there is.
- **Only the owner asks for a proof**, with a session or a token they made (`Own` in `api_access.rs`, else
  `OWN_TOKEN_REQUIRED`): of their own webhooks with `ProveWebhookHost`, of their application's with
  `ProveAppWebhookHost`. Who allowed the application cannot, with its token. An application's host is challenged through
  a webhook the owner has there under the application, if there is one: anybody who allows it can make one whose secret
  its server does not know.
- **Challenges are no deliveries**: they take nothing from the two budgets of those, and those nothing from them. The
  proof is the way out of the budget per host, so other people's traffic must not close it. They have two limits per
  registered name and hour: 3 for each person who asks, whatever they own, and 60 for everybody on the server. A refusal
  names the limit (`attempt.over_budget`) and when to try again (`retry_at`). What remains: twenty accounts that work
  together can keep one name from being proved for as long as they are the first to ask when the hour is over.
- The proof is kept per application, or per person for what is their own (their bots and tokens included), and exact host
  (`dev_webhook_destinations`): who runs `hooks.example.com` does not speak for `www.example.com`. From then on what goes
  there counts only for each person, so (where there is a budget per host) the room grows with the people who allowed the application. A new URL on another
  host needs its own proof, another path or port of the same host does not (the specification asks for a check at every
  change of the URL): where the paths of a host belong to different people, one of them speaks for all, for that
  application or person only. Every webhook has a destination (`NOT NULL`). It goes, and its proof with it, in the hourly
  housekeeping after the last webhook to the host is gone, but not within a day of the last one that was pointed there.
  A proof does not end when the host changes hands: a server its name comes to point at, without a certificate for that
  name, gets TLS connections that fail and no request.
- An account's own webhooks receive nothing while it is suspended, under the minimum age or held until it confirms its
  address, nor do a bot's while it is switched off or its owner is any of these. The fan-out keeps the set of subscribed
  event types in memory, so an event nobody subscribes to costs no query.

**Bots.** A bot is an account in identity's `users` table (no email, no password; created through
`tokuly_identity::bots::create_bot_account`) plus a `dev_bots` row with what is this domain's own: the owner's switch
and the deletion. Who owns it is the account's `users.bot_owner_id`, the only record of it, which this domain reads in
joins and changes only through identity; every change of owner holds the bot's `dev_bots` row lock. A bot answers to its owner: a block
between the owner and someone else stands between the bot and them wherever blocks are checked
([social](social.md#blocks-and-bots)). A bot token holds every scope a person's does except
writing location, school and federation (`geo`, `school`, `federation`), and holds no wallet scope (`SCOPE_NOT_FOR_BOTS`; also at verification). A bot earns and spends nothing:
the ledger refuses its account ([wallet](wallet.md)). The bots of demo operators (`TOKULY_DEV_DEMO_OPERATORS`, who also
know `TOKULY_DEV_DEMO_PASSWORD`) write everywhere but the wallet. What a bot sent stays with its recipients, who can
still report it, so the `dev_bots` row of a deleted bot is kept, marked deleted, and the account keeps its owner for the
retention (`Dev::bot_owner` answers meanwhile); when it runs out, housekeeping drops the row and has identity forget
the owner. A bot suspended by moderation cannot be deleted by its owner (`BOT_SUSPENDED`),
nor an application disabled by moderation (`APP_DISABLED`); both keep their place in the owner's allowance.

**Handing a bot over.** The owner offers a bot to one person (`OfferBotTransfer`), who accepts (`AcceptBotTransfer`)
or declines (`CancelBotTransfer`, which also withdraws an offer).

- An offer lasts 7 days; a new offer of the same bot replaces the open one. `RECIPIENT_NOT_FOUND` towards the owner,
  a bot, a suspended account and anyone in a block with the owner; accepting asks again (`TRANSFER_NOT_FOUND`).
- Acceptance happens exactly once in one transaction: the bot must still be the offerer's and not suspended, the
  receiver must have room (`TOO_MANY_BOTS`). It writes the new owner onto the bot's account; a deletion by the previous
  owner at the same moment either goes first (the offer is then `TRANSFER_NOT_FOUND`) or finds the bot no longer theirs.
- From the commit on, the bot carries the new owner's blocks instead of the previous owner's (the social graph's
  caches are told through `SocialGraph::bot_owner_changed`; so are they when a bot is made).
- **The previous owner loses control at once:** the bot's webhooks are deleted (its tokens' too), every token of the bot is
  revoked (`bot_transferred`), and a bot token whose creator is not the bot's owner is never accepted. Profile, followers and
  posts stay with the bot.
- **The new owner inherits what the bot received** (direct messages, inbox, notes); the offer and accept screens say
  so, and every direct conversation of the bot gets a server notice once per hand-over (「このボットの持ち主が変わったよ」 /
  "This bot has a new owner").
- Accepted offers are the record of who owned a bot before (`Dev::bot_owner_at(bot, time)`), kept for the retention, so
  a report about something the bot did leads to whoever ran it then.

**Audit.** Token, application and bot actions are written to the account's security log through identity
(`API_TOKEN_CREATED`, `API_TOKEN_REVOKED`, `BOT_TOKEN_CREATED`, `APP_AUTHORIZED`, `APP_ACCESS_REVOKED`,
`APP_SECRET_ROTATED`).

**Analytics** `dev.api.request`: one per request made with an API token (subject token, app or bot; `value` the
milliseconds; `props = { procedure, error }`; no owner). `UsageService.GetUsage` reads it.

### Where an access ends

What a domain hands out to a credential and works without it afterwards (a stream key, the address of an
overlay, a webhook's address) would outlive the access. So every way an access ends passes one place, `core.api_tokens.end_access`, in the transaction that ends it, or right after it when it
ended for many at once (below):
each domain that hands something out registers a `HandedOut` there (`when_access_ends`) and ends what it gave. No event
and no timer is involved. It is told the credentials (`ApiToken::id`), what is left to them (nothing, nothing while
suspended, or fewer scopes) and who did it, which decides only whether the person has to be told.

| What ends | How |
|---|---|
| a personal or bot token | revoked, a changed password, a suspended or deleted account, the bot switched off (`Suspended`), deleted or handed over, `sessions revoke-all`, found past its time by the housekeeping |
| an authorization | withdrawn, the application deleted, the person suspended or deleted, a mini app's consents narrowed, its mini app ended for everybody or became one for adults only |
| what was given to one that stands | the application taken down or its owner suspended (`Suspended`); a scope no longer asked for; a refresh token or a code used twice, since it is in two hands and nobody can tell whose (RFC 9700, 4.14.2; RFC 6749, 4.1.2); `sessions revoke-all` |

`tests/dev/access_ends.rs` goes through them; a way that does not pass is a bug. To hand something out, a domain holds the
credential in its transaction first (`core.api_tokens.hold`), so that an end at the same moment finds it. What stops
giving a scope without anything happening (a token past its time) it asks when what it handed out is used
(`core.api_tokens.gives`).

**What ends for many at once ends by one row**, however many people that is: a barrier in `dev_oauth_revocation_barriers`.
From its commit on none of the consents it names stands, nor any token, code or refresh token issued from one.

| What happens | The barrier's scope | What is over |
|---|---|---|
| a mini app is taken down, deleted or moved to another address; a draft is moved, or its owner turns developer mode off | `everyone` | every consent of that kind given until then |
| a mini app becomes one for adults only (staff, or an approved update) | `minors` | the same, of whoever was no adult on that day (`is_adult_on`), the owner aside. It is the day of the barrier that counts: whoever turns 18 later is asked again, also when the mini app is open to everybody again |
| an application is deleted | `client` | every consent and everything issued to it |

A scope a mini app stops asking for (an approved update, a new draft) is one row too, in `dev_oauth_dropped_scopes`: from its
commit on no consent of that kind given until then holds the scope (writing leaves reading), one with nothing left stands no
more, and every token that carries it is over. Asked for again, it is allowed anew; what a person allows after that is from
after the row (`scopes_at_ns`).

The rows stay for a while, and whoever asks what somebody allowed reads the view
`dev_oauth_standing_consents`. **Read that, not `dev_oauth_consents`, wherever a consent is shown, counted or acts.** The job `dev.clear_mini_app` then takes the rows away with what was handed out to them (`end_access`, as above): a
webhook is told nothing and a stream key opens nothing meanwhile, since both ask whether the consent stands. Someone who
allows the mini app again before that has a new consent, which the job leaves. A barrier is not swept while
anything it ended is there; one for minors goes with the last of theirs, and until then (a minute or two with a million
people) it goes by the birthdate the account has now, should that be corrected meanwhile. How many people use the mini app
counts them until they are taken away. A deleted mini app's list of who opened it goes the same way (`dev_mini_app_current_uses`).

## Payments

A person pays an application's owner in coins (`AppPaymentService`, `payments.rs`, `dev_app_payments`).

- **What is sold is the developer's business.** A payment is a title the person reads (1 to 80 characters), an
  amount (1 to `max_app_payment` coins) and a reference of the developer's own. Tokuly keeps no catalogue and no
  record of what was bought. This is the shape of
  [Telegram's payments for digital goods](https://core.telegram.org/bots/payments-stars) (an invoice with a
  payload, delivered on `successful_payment`), not a catalogue of products with entitlements as
  [Discord's](https://docs.discord.com/developers/monetization/one-time-purchases): that would be a second store to
  build and to moderate. No standard covers a platform's own currency paid to an embedded application (the W3C
  Payment Request API hands a payment method to a merchant and needs a payment processor).
- **The application asks, the person pays.** `RequestAppPayment` moves nothing: it is called with the person's
  OAuth token of the application (`wallet:write`), or by Tokuly's own client for a mini app the person has open and
  granted `wallet:write`. `ConfirmAppPayment` and `DeclineAppPayment` are session only, so no token of any kind
  moves coins to its own developer: the person confirms in Tokuly's sheet, outside the application's frame, or on
  Tokuly's page for the payment. Each
  payment is one confirmation; nothing lets an application charge again, and there are no subscriptions. A request
  can be confirmed for 15 minutes; one nobody confirmed is deleted a day later by the hourly job. A person can be
  asked 30 times a minute, by all applications together.
- **Tokuly's page** is where an application that is no mini app sends the person: `/pay/<id>` on the web, a screen of the
  app under the same address (`confirm_url`, written by `Dev::confirm_url`). It asks the same question as the sheet, with
  the same component (`PaymentQuestion` in each app), of the payer alone, signed in, and never inside a frame. After the
  answer it leads to the `redirect_uri` the application asked with, plus `payment_id` and `payment_state`. That address is
  held to the consent screen's own check (`Dev::check_redirect`: the registered addresses, to the letter, but for the port
  of a loopback address), when the payment is asked for, where another is refused with `REDIRECT_URI_MISMATCH`, and again
  whenever the page would lead there: one taken out of the registration since, or of an application that is disabled,
  leads nobody anywhere. The page names the host before the answer, as the consent screen does.
- **The coins** move through the wallet's ledger in the transaction that marks the row paid
  ([wallet](wallet.md#for-other-domains): `ledger_tx::transfer`, reason `dev.payment`, key `dev.payment:<id>`): from
  the person's coins to the owner's earnings, minus `app_payment_fee_percent`. So the person's own monthly limit
  holds (`SPENDING_LIMIT_REACHED`, passed on unchanged), a bot neither pays nor is paid, and the owner is paid out
  as for every other earning. Nothing is added for any age.
- **The owner is not told who paid.** Their side of the ledger hides the payer (`Hides::Payer`), and a payment
  names the payer as the application knows them (`app_user_id`, the pairwise ID of a mini app's person). The payer
  sees whom they paid: a mini app names its developer.
- **Giving back** is the owner's, whole: `RefundAppPayment`, signed in or with a personal token (an application
  acting for its owner is not its owner). The ledger's `refund` does it and refuses when the earnings were paid out
  since or an account of the payment is gone (`REFUND_IMPOSSIBLE`). A person does not refund themselves, and staff
  have no call of their own for it: they take an application down and adjust balances as for every other transfer.
- **A trial** is a payment the owner makes in their own draft, in developer mode. It goes the same way (the sheet, the
  states, the events, giving back) and moves nothing: no ledger entry, no fee, `net` 0, whatever the owner has. It is
  marked everywhere it is listed (`AppPayment.trial`, `trial` in the events and so in the webhooks, the export). Whether a
  payment is one is decided once, on the server, when it is asked for (`Dev::is_trial`): Tokuly's own client asks for the
  draft, and `openable_mini_app` gives a draft to the application's owner alone and in developer mode, read again when it
  is confirmed. An OAuth token never asks for one. The table refuses a trial of two accounts, a payment to oneself that
  is none, a trial with a ledger entry and a real one paid without
  (`dev_app_payments_trial`, `dev_app_payments_moved`).
- **Refused, with nothing moved:** the owner in their own application outside a draft (`OWN_APPLICATION`); an application that is
  disabled, or whose owner is suspended, gone, under the minimum age or held for its address, also when that
  happened after the request (`APP_SUSPENDED`, read again under a lock on the application in the paying
  transaction); a payment that ran out, was declined or given back; a server with `app_payments` off
  (`PAYMENTS_OFF`).
- **The developer delivers** on `GetAppPayment` saying `PAID` (with the payer's token of the application, or as
  the owner) or on the webhook `app_payment.paid`, never on the word of the page in the frame.
- **Account deletion and export:** what an erased account was asked for and did not pay is deleted; what it paid
  or was paid stays as bookkeeping without the account, as in the wallet. A deleted application's payments keep
  its name, the title and the amount, for the payer. The export has what the person paid, and what their
  applications were paid without who paid.

## For other domains

```rust
Dev::new(core, identity, DevConfig) -> anyhow::Result<Dev>   // registers the token verifier, the APP subject, the exporter
dev.register(router) -> connectrpc::Router
dev.http_routes() -> axum::Router                              // merge into the API router, inside the auth middleware
dev.spawn_workers()

// Bridges the server hands in (backend/crates/server/src/bridges.rs):
dev.set_images(Arc<dyn tokuly_dev::ImageStore>)                // media: image(uploader, asset) / hold / release, for icons and avatars
dev.set_conversation_notices(Arc<dyn ConversationNotices>)     // chat: post a server notice to a bot's direct conversations, once per key
dev.set_social_graph(Arc<dyn SocialGraph>)                     // friends_among(user, candidates) for mini apps; bot_owner_changed(bot, owners)

dev.bot_owner(bot_id) -> AppResult<Option<Uuid>>                // for moderation; also bots deleted within the retention
dev.bot_owner_at(bot_id, time) -> AppResult<Option<Uuid>>
dev.set_app_rate_tier(app_id, "standard" | "elevated") -> AppResult<()>
```

Worker bodies (`fan_out`, `on_account_event`, `deliver`) are public for tests. Also public:
`tokuly_dev::{scopes, secrets, delivery, webhooks}` (scope catalogue, secret formats, where a delivery may go, the
event-type catalogue). No event is emitted in identity's name: a bot is not announced as `identity.user.created`.

HTTP routes (`Dev::http_routes()`): `POST /oauth/token` (RFC 6749: `authorization_code` with PKCE `S256` required,
`refresh_token` with rotation, reuse revokes the family and [what the consent was given](#where-an-access-ends), and the device-code grant; a grant of a suspended account is
`invalid_grant`), `POST /oauth/revoke` (RFC 7009), `POST /oauth/introspect` (RFC 7662, for a mini app's server to learn
who signed in: it answers only for the client's own tokens with the scope `account`, with a per-app subject, never Tokuly's ID, and
`active: false` while the person is suspended or held for their age or address),
`POST /oauth/device_authorization` (RFC 8628, only for applications registered with `device_flow`; approval at
`<public url>/device`), `GET /.well-known/oauth-authorization-server` (RFC 8414; issuer `<public url><api path prefix>`)
and `GET /reference/descriptor.binpb` (the `FileDescriptorSet` of the whole API). The protocol is `oauth-as`'s; its
records are in `dev_oauth_*`. The authorization endpoint is the web app's page `/oauth/authorize`, driven by
`AuthorizationService`.

## Events

Payload structs are in `tokuly_dev::events`.

Emitted:

- `dev.payment.paid` / `.refunded` — a person paid an application's owner, or the owner gave it back
  (`PaymentEvent`: the payment, the application, its owner, the payer as the application knows them, amount, what
  reached the owner, whether it was a trial, title, reference). No actor: the payload goes to the owner's webhooks as it is
  (`app_payment.paid`, `app_payment.refunded`).
- `dev.bot.transferred` — a bot was handed over to `to_id`, who accepted.
- `subject.deleted` — an application was deleted (`SUBJECT_TYPE_APP`).

Why a token was revoked stays with it (`dev_tokens.revoked_reason`: `owner`, `password_changed`, `banned`,
`bot_deleted`, `bot_transferred`, `account_deleted`, or `operator` for `tokuly sessions revoke-all`).

Consumed:

- Consumer `dev-accounts` (`Dev::on_account_event`; every branch gives the same result run twice or late, since what a
  ban revokes is what existed when it happened, `occurred_at`, and what a password change revokes is what was made
  under another password):
  - `identity.user.banned` — revokes every token the account created (its own and its bots') and every token acting as
    it, and its authorizations of applications existing at that moment. Unbanning restores nothing; the tokens of
    applications the account owns are refused while it is suspended.
  - `identity.user.unbanned` — nothing restored; what was not revoked is judged afresh at once instead of when the
    cached refusal expires.
  - `identity.user.password_changed` — a change or a reset: revokes every personal and bot token the account created
    under the password before. This is one rule with two parts: **a token is good for the password it was made
    under**. Each token remembers a fingerprint of its creator's password hash (`dev_tokens.password_mark`), and both
    parts compare it. The check at verification refuses a token whenever the database is asked. The event revokes the
    rows, used again or not, and drops the kept answers. Neither does without the other: before the event arrives only
    the check refuses, and it alone catches a token whose creation read the old password and was stored after the event
    was handled; without the event a kept answer lasts up to a minute, and an unused token stays listed as live.
    What the account granted to applications (OAuth) is not made under a password and outlives a change of it.
  - `identity.user.birthdate_given` — credentials are judged afresh: while the account is under the minimum age
    (`Identity::too_young`) its tokens, its bots' tokens and what it granted to applications are refused
    like revoked ones (an application learns nothing about the age), the applications it owns are suspended, and its
    webhooks and its bots' receive nothing. Nothing is revoked. See [product rules](../product.md#rules).
  - `identity.user.email_verified` — credentials are judged afresh: what was refused with `EMAIL_UNVERIFIED` works at
    once.
  - `identity.user.deleted` — deletes the account's tokens, applications (with every user's authorization of them and
    their mini apps), the authorizations it gave (a mini app's among them), the list of mini apps it used, the webhooks about it with their logs, its proofs of hosts, and its bots (whose
    accounts are then deleted through identity). For a bot account the record of who owned it is kept.
  - `dev.bot.transferred` — its own event: every direct conversation of the bot gets the new-owner notice, keyed on the
    event ID so a redelivery posts nothing new; nothing happens without the chat bridge.
  - `admin.content.removed` — `SUBJECT_TYPE_APP`: the application is disabled (`AppStatus.DISABLED`, the reason shown to
    its owner), its tokens stop at once, its owner is notified. Other subject types are ignored.
  - `media.asset.deleted` — a removed picture is taken off the applications, mini apps (draft and approved) and bots
    that showed it.
- Consumer `dev-webhooks`: the webhook source topics (the catalogue above), stored as deliveries for the webhooks that
  subscribed.

## Notifications

System notices (no actor, inbox + push):

| Kind | Recipient | When |
|---|---|---|
| `dev.token_created` | the account | A personal access token was created for it. |
| `dev.app_authorized` | the user | They gave an application access for the first time. |
| `dev.app_disabled` | the application's owner | Moderation disabled the application. |
| `dev.webhook_disabled` | the webhook's owner (a bot's owner) | Deliveries kept failing and the webhook was disabled; one made with a token names the token, one an application made is not announced. |
| `dev.mini_app_reviewed` | the application's owner | Staff approved or rejected their mini app (the note says why). |
| `dev.mini_app_taken_down` | the application's owner | Staff took their approved mini app down (the reason says why). |
| `dev.mini_app_marked` | the application's owner | Staff marked their mini app adults only, or took that mark off. |
| `dev.bot_transfer_offered` | the person a bot is offered to | Somebody offers them a bot; actor: the owner. |

## Background work

Two consumers; job `dev.webhook.deliver` (`DeliverJob { delivery_id }`, one attempt at a
delivery, claimed in the database first so it is idempotent), queued in the transaction that stores the delivery or
records the attempt before it, at the time the retry is due; hourly job `dev.housekeeping` (delivery log past its retention,
OAuth token pairs that are used up, the webhooks of credentials that ran out or lost `dev:write`, destinations no webhook goes to, the ownership records of bots deleted past the retention: their `dev_bots` rows and their accounts' owners; payments nobody confirmed, a day after they ran out). Attempts at one webhook are settled one at a time (row lock), so
a webhook is disabled and its owner told exactly once and an attempt in flight meanwhile is recorded but not retried.

Job `dev.clear_mini_app` (`{ app_id, by }`), one an application: takes away, 1,000 people a run, what
[ended for many at once](#where-an-access-ends), then who opened a mini app that is deleted and where the webhooks of a
deleted application went.

## Registrations

- Token verifier for `tkl_` secrets (`tokuly_core::api_tokens`); subject resolver for `SUBJECT_TYPE_APP`
  (its page for a viewer: `/miniapps/<id>` where they can open the approved mini app, else `/developers/authorized`);
  data exporter.
- `MiniAppReviewService` needs the `moderator` role; the mini app rules are in [mini apps](../develop/miniapps.md).

## Settings

`TOKULY_DEV_*`: per-account caps (tokens, applications, bots, bot tokens, webhooks), the request rate tiers
(`standard`, `elevated`), OAuth lifetimes (access token, refresh token, authorization code, device code and poll
pause), the rotated-secret overlap, the webhook delivery numbers (timeout, attempts, retry pause, disabling thresholds,
rates per person and per host, log retention), the retention of bot ownership records, payments to applications (`app_payments`,
`max_app_payment`, `app_payment_fee_percent`; [for operators](../operate/configuration.md#selling-coins-and-paying-out)), and two development-only switches that make
startup fail in production (`TOKULY_DEV_WEBHOOK_ALLOW_PRIVATE`, `TOKULY_DEV_MINI_APP_ALLOW_LOOPBACK`). Keys and
defaults are in `tokuly.example.toml`.
