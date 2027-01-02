# identity — アカウント・プロフィール

Crate `tokuly-identity`, migrations `0100_identity.sql`,
`0101_identity_minor_defaults.sql`, `0102_identity_sealed_recovery_codes.sql`, …, `0125_profile_extras_link_pending_index.sql`,
API `tokuly.identity.v1` (`AuthService`, `AccountService`, `ProfileService`).
Depends on `core`, `proto` and `media`. Every other domain depends on it.

Accounts, sessions, profiles and settings. Passkeys, TOTP and device login sit
beside rotating refresh tokens.

## Behaviour

- **プロフ帳.** A profile carries MBTI, blood type, zodiac, pronouns, 推し,
  favourite things as tags, links verified by `rel="me"`, a longer bio, a theme
  colour and style, a song pinned from Spotify, and question-and-answer cards
  (curated prompts or free ones). Every field and card has its own audience;
  fields take public, followers, friends, close friends or private, cards also a
  circle. A block in either direction hides the whole profile. A locked
  account's public parts reach its followers and friends only and stay out of
  search documents and tag suggestions.
  Tags are suggested once enough people
  show them.
- **A name or a handle typed into a search of people** is read one way everywhere (`tokuly_core::names::NameQuery`,
  in the clients `@tokuly/core/text/called` for people at hand): full-width letters, digits and `＠` are the half-width
  ones (NFKC), so what a Japanese keyboard writes finds the handle. Names are
  stored as written and compared in the same form, `normalize(display_name, NFKC)`, which has the index of the search
  (`users_plain_display_name_trgm`); the staff's account search and a community's member directory compare them so too.
- **Birthdays** follow one privacy setting that every domain reads (nobody,
  friends or everyone), as month and day: nobody else ever gets the year. A birthday is shown through
  `Identity::visible_birthdays`, never read raw.
- **A settings save names what it changes.** `UpdateSettings` takes the changed
  settings only (`PrivacyChange`, `AppearanceChange`: every field optional) and
  lays them over the stored ones under a lock on the account's row
  (`settings::update`, also behind `birthdays::set_birthday_audience`), so
  devices with older copies undo nothing and two saves at once both land. Rules
  about several settings hold for the result. A request that names nothing is refused
  (`SETTINGS_INVALID`). `custom_colors` and `deck` are one setting each,
  replaced as a whole (no colours and an empty layout are values too);
  `drop_custom_colors` takes single colours out.
- **Bots** (made on the developer platform, see [dev](dev.md)) carry the bot
  flag and their owner (`users.bot_owner_id`, the only record of who owns a
  bot; a deleted bot keeps it until the developer platform's retention runs
  out). Bots never count as people: places where only people
  count (friend suggestions, leaderboards, rankings, nearby discovery, intro
  counts, anonymity group sizes) use `humans_only`. A bot answers to its owner:
  the view `account_principals (account_id, principal_id)` maps every account to
  itself and a bot with an owner also to that owner, read live, so a hand-over
  takes effect with its commit. It is the one place an account is resolved to
  the person accountable for it; blocks go through it
  ([social](social.md#blocks-and-bots), [notify](notify.md)).
- **Sessions** are read and written here only. A domain that keeps something per session (push registrations, the
  devices of secret talks) joins the view `live_sessions (id)`, the sessions that are signed in; how recently
  accounts were here is answered by `tokuly_identity::activity`.
- **Defaults** (`settings::default_privacy`) are one set for every age, chosen for a high-school student using
  Tokuly with friends: found, asked, followed and invited by everyone; messages and calls from friends; notes for
  followers; what one posts is on friends' maps; strangers nearby find nobody who has not turned that on. A changed
  default comes with a migration that writes the earlier one down for the accounts there are (`0115`).
- **Reach**: who finds, asks or messages an account follows its settings
  (`tokuly_social::reach`), whatever its age. Accounts that had the earlier
  defaults keep the friends-of-friends audiences they have stored until they
  change them.
- **Limits** follow the age today. An account without a birthdate is asked on its
  next sign-in and counts as a minor until it answers. The answer is given once; how it changes after that is
  [below](#changing-a-birthdate). From too young to old enough the account is let in with
  its next request ([what a session may do](#what-a-session-may-do)). What it already posted for everyone stays where it is: the indexer and the audiences read at the time of
  reading follow the new age, the rest is the moderator's to remove. A birthdate under the
  minimum age (`TOKULY_MIN_AGE`, 13) makes the account **too young**: it signs
  in only to read why, to have a wrong date changed and to delete itself until it reaches that age (midnight in
  the account's time zone). Sign-up refuses below it (`AGE_RESTRICTED`, with the age). `Me.min_age` tells it to the
  clients, whose texts name no age of their own.
  What age decides is in [`docs/product.md`](../product.md#rules).
- **Access blocks** (`access_blocks`) say who may not sign up and, where a block covers it, not sign in: by network
  (an address, a range; a single IPv6 address means its /64) or by mail domain (the registrable one with its
  subdomains). Every way to an account or a session asks one function, `Identity::admit`, and what it returns
  (`Admitted`) is what creating a session takes, so a new way in cannot leave it out. The address asked about is the
  one `tokuly_core::proxies` resolved, never a header a client can set.
  - *Whoever is stopped is told*: `NETWORK_BLOCKED` (this server takes no sign-ups or sign-ins from where they are) or
    `EMAIL_DOMAIN_BLOCKED` (nor mail addresses of that domain, in a sign-up, a sign-in and a change of the address). A
    sign-in says so once password (or passkey) and second factor were right: which mail service an account uses is
    nobody else's business. An invitation does not get around a block.
  - *A refused sign-in uses no recovery code up*: the code is spent in the transaction that creates the session.
  - *A suspended account is told that it is suspended* there as anywhere else, and gets its way to appeal (below):
    that is no session.
  - *Who is in stays in*: refreshing a session, switching accounts and the hand-off from the app to the web are not
    asked, a password reset gives no session, and bots are made by an account that exists.
  - A block counts what it stopped (`sign_ups_stopped`, `sign_ins_stopped`, `mail_changes_stopped`) and when last;
    nothing that was typed and no address is kept.
  - `Identity::sign_in_networks` lists where an account signed in from in the last 30 days, with a count of other
    accounts, from `security_events.network`. A failed attempt does not count: it may be somebody else's. A block copies
    the network alone, so the security log's own retention stays as it is.
  - Making and lifting them, with who and why, is [admin](admin.md)'s.
- **New passwords** (sign-up, change, reset) need 8 to 256 characters and a zxcvbn score of 2 (`password::MIN_SCORE`:
  about a million guesses; eight random characters have it, `sakura2010` does not). The product's name, the handle, the
  name and the address before its `@` count as words guessed first. There is no other rule: no forced symbols, no
  expiry. `password::hash_new` judges and hashes in one, the only way to a hash, and refuses with
  `PASSWORD_TOO_WEAK`; a password from before is not judged at sign-in. The clients are told the score
  (`AuthCapabilities.password_min_score`) and say while one is typed whether it is easy to guess
  (`@tokuly/core/session/password-strength`: zxcvbn-ts, 240 kB gzipped, loaded at the first character). They refuse
  nothing by it, since the two estimators can differ by a step on odd passwords; `passwords.json` beside it holds both
  to the same scores. Neither knows Japanese words in Latin letters beyond those among the common passwords.
- **Terms**: sign-up stores the version of the terms it agreed to
  (`TOKULY_TERMS_VERSION`, 0 by default) and when. When the operator raises it,
  `Me.terms_agreement_required` turns true for everyone who agreed to an older
  one; the web and the app then ask once, with links to the pages, and
  `AgreeToTerms` records the current version. Nothing is held back on the
  server meanwhile. Both are in `Me`, so in the data export.
- **Who may sign up**: anyone, someone invited, or nobody (`registration_open`,
  `registration_invite_only`; `AuthCapabilities.registration` tells the sign-up
  screens, which ask for the code or say that sign-ups are closed). By
  invitation only, `SignUp` needs the current invite code or link of an account
  in good standing (not banned, deleted, too young, held until it confirms its
  address, nor a bot), else `INVITE_REQUIRED`; the codes are the friend invites
  of the social domain, asked through `ProfileExtension::inviter_of` (identity
  depends on no other domain). One account's code lets in 20 sign-ups a day.
- **Guests** (`guest_viewing`: `auto`, `on`, `off`): whether someone without an account may read what
  everyone may see. The RPCs that read such content are one class (`Caller::Guest` in
  `tokuly_core::api_access`); with guest viewing off they need an account like any other, so a closed
  server answers a guest nothing but what signing in needs (`Caller::Anyone`: sign-in, capabilities,
  an invitation or a shared position by its code). The realtime gateway follows the same setting
  (`TopicGuards::let_guests_in`, set at start-up next to the RPC gate): with guest viewing off an
  anonymous connection is refused every topic (`TOPIC_FORBIDDEN`) except the kinds whose name is
  itself the secret, which their domain declares with `TopicGuards::open_to_anyone` (`overlay:`,
  `share:`). `auto` is on where anyone may sign up and off where
  sign-ups are by invitation only or closed. `AuthCapabilities.guest_viewing` tells the web, which then
  shows the pages of one public thing without a session. A guest gets a profile (`GetProfile`) only
  where a stranger's search would find the account (`users::findable_by_anyone_among`);
  otherwise the answer is `USER_NOT_FOUND`, as for nobody.
- **The sign-in and sign-up pages are whole in their HTML.** They are read and typed into before their code is there,
  so the web server asks which parts they have while it draws them (`apps/web/src/lib/sign-in-answers.ts`). What only
  the browser can ask (the accounts it still holds) stands at the end of the page, `after` of `AuthLayout`.
- **A challenge** (`challenge`, off by default): `pow` puts a proof of work in
  front of `SignUp`, `RequestPasswordReset` and a `SignIn` after three failures
  from one address or for one account within fifteen minutes. Those answer
  `CHALLENGE_REQUIRED` until `challenge_response` holds a good answer; the
  client asks `GetChallenge`, computes and sends the request again
  (`withChallenge` in `@tokuly/core/session/challenge`, the same solver on the
  web and in the app). It is ALTCHA's proof of work (the `altcha` crate) with
  iterated SHA-256: nobody is shown anything and no third party is asked. A
  challenge is signed with a key derived from the server's secret, lasts five
  minutes and is answered once. `challenge_work` is the most hashes a device
  computes. It makes each request cost time; it does not tell a person from a
  program. It is off until the operator turns it on. Another provider (a hosted widget) is
  an implementation of `challenge::ChallengeProvider`.
- **A confirmed address first** (`require_verified_email`): where it holds, an
  account that has not opened the link of its verification mail signs in only
  to do that: the mail again, another address (`ChangeEmail`), its own account,
  its deletion. Nothing others would see and nothing of theirs
  (`EMAIL_UNVERIFIED`; `Me.email_verification_required` tells the apps, which
  show one screen). The link may be opened anywhere; from then on
  every session of the account reaches everything, and the apps ask for `Me`
  again when they come back to the screen.
  `auto` (the default) holds accounts when mail is delivered: an SMTP server is
  set that is not the stack's mail catcher or one on the machine itself, so a
  server whose mail reaches nobody never locks anyone out. `on` and `off` say
  it outright. It holds accounts that already exist as well; a bot has no
  address and goes by its owner's. API tokens are held with the account: a
  personal token, a bot's token (by the bot's owner) and what the person
  authorized are refused with `EMAIL_UNVERIFIED`, an open stream ends at its
  next check (30 s), their webhooks stay silent and an application they own is
  suspended for its users. Nothing is revoked: from the confirmation on
  everything works again.
- **Connections** (`connections`, Spotify): the request begun with `BeginConnection` waits ten minutes for the
  account that began it and is finished once. Another account's `FinishConnection` is refused
  (`CONNECTION_OF_ANOTHER_ACCOUNT`) and uses nothing up. Which account began it is told only to a device that account
  is signed in on (`ListDeviceAccounts` with `connection_state`), so the clients can offer to switch.
- **Several accounts on one device** (main, 裏垢, creator; a limit of five):
  each is added by a full sign-in with `add_account` and keeps its own session;
  the others are parked (`RefreshToken` answers `SWITCH_REQUIRED` for a parked
  session). `SwitchAccount` activates one without its password, asking for its
  TOTP when two-factor is on and its session on that device has not passed it
  within a set time. `SignOut { all_accounts_on_device }` signs every account
  out (a shared computer). Web clients get the parked refresh tokens in a second
  HttpOnly cookie, `tokuly_ra`. The server never links the accounts. Security
  log entries `ACCOUNT_SWITCHED` and `SIGN_IN` with `added_account`; the
  model and threat model are in `crates/identity/src/device_accounts.rs`.
- **How long an access token lasts.** The answer that brings one says for how many seconds it is good, as OAuth's
  `expires_in` does ([RFC 6749, 5.1](https://www.rfc-editor.org/rfc/rfc6749#section-5.1)). The client counts them from
  when the answer came and renews in the last minute; a call refused with `TOKEN_EXPIRED` all the same is sent once more
  with the next token.
- **Refreshing.** Every `RefreshToken` rotates the session's refresh token. Until its answer is known to have arrived, the
  client that made the rotation may present the replaced token again and gets the same new one, however often and
  however much later: the answer may have been lost on its way, and a device can be offline for days. An access token
  names the rotation it was issued with (`rot`), and the first request with it says that the answer arrived
  (`sessions.rotation_used_at`). After that the replaced token is taken for 60 seconds more, for a
  request that was on its way by then (an answer is taken for 30, `packages/api/src/session.ts`). The same
  client means the same kind (web or app) and user agent without its version numbers (`sessions.rotated_by`: it may be
  updated while it is offline), not the same address: a phone loses answers while it changes networks. Both can be
  copied, so this stops a stolen token used without that care, not a thief who knows the client. A stolen token that
  was replaced can so be repeated until the owner's client uses the answer, at most until the session expires; a thief
  who uses what a repeat gave makes the owner's next refresh the replay, which ends the session for both. After the
  period, from another client, or with an older token, it is a replay: the session is revoked for
  everyone (`REFRESH_TOKEN_REUSE` in the security log). A refresh that failed for a reason that says nothing about
  the session (the database did not answer) leaves the browser its cookie.
- **One refresh at a time on a device.** The tabs of a browser and its service worker share the cookie, and neither the
  order in which their requests arrive nor whose answer sets the cookie last is known: a request that arrives after two
  others were answered, or an answer that puts an older cookie back, would end the session of the person themselves. So
  whatever gets the browser another token (a refresh, a sign-in, a switch) does it in turn, under one
  [Web Lock](https://developer.mozilla.org/en-US/docs/Web/API/Web_Locks_API), and tells the others the answer
  (`packages/api/src/browser-session.ts`): who waited goes on with that token and asks for none. A page that goes gives
  its turn up, so its refresh ends with it (never `keepalive`). One the browser ended while the page still runs is asked for
  again by the service worker, in a turn of its own (`BrowserSession.outside`). One the system put to sleep in the middle of its turn
  loses it after 35 seconds. Browsers have no locks at an address without https: there each asks as it needs. The app has
  one session object for its screens, its tasks in the background and its widget, which refreshes once for all.
- **Signing out.** `SignOut` ends the session of the access token, or without a valid one (it ran out) that of the
  refresh token, in the body or the cookie. It follows OAuth's token revocation (RFC 7009): the session's access
  tokens stop with it, a token that names no live session is answered with a yes as well, and without an answer the
  client takes the session for alive and asks again. The current token and the one before it both end the session,
  whenever that is: whoever signs out gives something up, so it is `SIGN_OUT` in the security log and never
  `REFRESH_TOKEN_REUSE`. For every session of the account (`all_sessions`) speaks only a token a refresh would still
  take; a replaced one past that ends its own. What the server did not hear of is owed by the client, which is signed
  out all the same: the studio keeps the token in the keychain, the app among its departed ones
  ([mobile](../develop/mobile.md#tokens)), the web, which cannot delete its HttpOnly cookie, a note in the browser's storage
  (`OwedSignOut` in `packages/api/src/session.ts`) that keeps every tab from going on with it.
- **What a replaced token still does.** For the accounts of a device
  (`ListDeviceAccounts`, `SwitchAccount`, `RemoveDeviceAccount`) a replaced token counts exactly as long as for a
  refresh, so a lost answer to a switch is asked for again and no parked account drops off the device
  (`TokenState::of` in `crates/identity/src/sessions.rs` decides it for all of them).
- **A switch whose answer was lost.** The device goes on as the account it had, which is parked on the server. That
  account's next refresh answers `SWITCH_REQUIRED`, which ends nothing: the browser keeps its cookie, and the client
  (`packages/api/src/session.ts`) switches back to the account it shows, under the rules of any switch. When that asks
  for the second factor, the account is set aside instead: signed out on the screen, and among the accounts of the
  device to continue as with the code. Work done as an account that is meant to be parked never switches to it.
- **What a parked account's refresh token does.** Into the account it leads only through `SwitchAccount`. Without the
  second factor it can only give something up, and nothing of the account is answered: sign it out, here
  (`RemoveDeviceAccount`) or everywhere (`all_sessions`), and remove its push registrations on this device
  (`UnregisterDevice` with `refresh_token`, [notify](notify.md)). A spent token ends its session there as it does at a
  refresh, and is answered like one whose session is over (`ACCOUNT_NOT_ON_DEVICE`). An app settles this way what it owes for an account
  it set aside or signed out while the server could not be reached.
- **Opening the web from an app (hand-off).** `CreateWebHandoff` (a session's
  own, never an API token's or a hand-off web session's) makes a single-use
  code, valid for a minute, bound to the SHA-256 of a verifier the app made
  (`INVALID_VERIFIER`) and to a checked path of the web app (`INVALID_PATH`).
  `GET <api prefix>/auth/handoff?code=…` needs the verifier in the
  `x-tokuly-handoff-verifier` header, so a link someone was sent signs nobody
  in; it sets `tokuly_rt` and answers `303` to the path, and any failure
  answers `303 /login` without a cookie. The web session is linked to the app's
  session: an app session holds one (a newer hand-off revokes the one before),
  it ends with the app's session and refreshes only while that session is live
  and not parked. Security log entry `WEB_SIGN_IN_FROM_APP`. The model is in
  `crates/identity/src/handoff.rs`.
- **`share_posts_on_map`** is one setting for everything posted ([geo](geo.md#where-things-happened)), on by default.
- **No activity entries for profile edits**: an activity entry goes to friends
  as a whole, while each field has its own audience.

### An account that moved

`tokuly_identity::moves` holds the last move of an account (`account_moves`): where to, when, and whether it was undone. The federation domain writes it
([moving an account](federation.md#moving-an-account)); `Profile.moved_to` shows it, and follows and notes ask `ensure_not_moved`.

### Changing a birthdate

One module writes `users.birthdate` (`birthdate.rs`), whoever asks, in one transaction with the record and the events.

- **By the person** (`AccountService.GetBirthdate`, `PreviewBirthdateChange`, `ChangeBirthdate`; all three also while
  too young). `Route` says which way a change goes: a *correction* at once, as often as they like,
  unless `age::crosses_a_line`: one of `Identity::age_lines` lies between the two dates (judged by the date in UTC and
  in the account's time zone); then a *request* with a reason. One request waits at a time
  (`BIRTHDATE_REQUEST_WAITING`), and after a refusal the next may come 30 days later (`BIRTHDATE_REQUEST_TOO_SOON`).
  The preview tells what will begin, so the clients can say it before the person confirms.
- **By a moderator**: a decision on the request (`Identity::decide_birthdate_on`, on the transaction that closes its
  [case](admin.md#behaviour)), or of their own accord (`UserAdminService.SetUserBirthdate`,
  `Identity::correct_birthdate_on`; not while a request waits, which is to be decided instead).
- **While a request waits** `users.birthdate`, which every limit reads, holds the later (younger) of the two dates, so
  a query that knows nothing of requests is as strict as either asks for. `birthdate_on_record` and `birthdate_asked`
  hold the two. The birthday others see is `birthdate_shown`, the one on record.
- **What follows**: the limits of the new age at once, too young under the minimum age. No setting changes, in no domain.
- **What other people have with the account stays**: followers, requests, questions, conversations, whichever way the
  date moved, on the request, the decision and a refusal ([rule](../product.md#rules)).
- **The record** (`birthdate_changes`): who, when, from which date to which, the person's reason or the moderator's
  note, refused requests included. Read by `GetCaseBirthdate` for a case about that person, and in their own export
  (`birthdate_changes`, without the moderator's name or note); erased with the account. No event and no audit entry
  carries a date.

## For other domains

- `users::{summaries, summaries_ordered, summary, pick, filter_active}`,
  `settings::{privacy_of, privacy_of_many}` (the stored settings; how far they
  reach toward whom is `tokuly_social::reach`'s),
  `settings::{findable_by_anyone, findable_by_friends_of_friends}`.
- **Minors** (`age`): limits by the age today: `is_minor(core, id)`, `minor_on(birthdate, today)`.
  `Identity::age_lines()` is every age this server decides something by, across which a moderator changes a birthdate:
  the minimum age, 18, and each age an operator sets elsewhere (the one for payouts). A domain with such a setting
  names it once, when it is built (`Identity::decide_by_age`), and asks through the `AgeLine` it gets. No birthdate counts as a minor, a
  bot goes by its owner, `ADULT_AGE` is 18. What a correction would change for an account, by the same ages:
  `Identity::preview_correction(user_id, birthdate)`. Who reaches whom goes by none of these: ask
  `tokuly_social::reach`. `adult_if_born_by(today)` for a query: limits compare it with `users.birthdate`; what is
  shown as the birthday is `users.birthdate_shown`. Too young:
  `Me.too_young`, `Identity::too_young(birthdate, time_zone)` for what acts for
  an account without a session; its sessions reach
  `tokuly_core::auth::reachable_while_too_young` only. An unconfirmed address:
  `Identity::requires_verified_email()`, `Identity::held_unverified(user)`,
  `Identity::held_for_email(confirmed)` for what acts for an account without a
  session; its sessions reach `tokuly_core::auth::reachable_while_unverified` only.
  Both holds are looked up with every request
  ([what a session may do](#what-a-session-may-do)).
- **Answers a person gave** (`answers`): a domain that keeps a consent asks `Identity::answers_of(ids)` before it acts
  on one. `counts(answered_at)`: not given while under the minimum age, by the birthdate stored now or by one that
  was replaced (`users.answers_void_before`, written with the change; for corrections from before the column,
  migration `1604` took it from the audit log). `in_force()`: it may be used, and
  they may be asked: not while they cannot change it (too young, suspended, held for an unconfirmed address), nor once
  they asked for their account to be deleted, though they can still sign in and cancel that. `may_act()`: they can use
  the app; a job that does later what somebody asked for looks at it, since no session is refused there.
- **Bots** (`bots`): `create_bot_account(tx, owner, handle, display_name, bio)`,
  `set_bot_owner`, `forget_deleted_bot_owners(tx, bots)` (only bots whose
  account is deleted or due for deletion), `service_bot(core, handle, display_name, bio)` (an ownerless
  bot the server runs, made on first use under a handle nobody can claim:
  Tokuly Bot), `is_bot`, `bots_among`, `bot_owners`, `humans_only(core, ids)`
  (or `NOT u.bot` in a join on `users`).
- **Birthdays** (`birthdays`): `shared_birthdays(core, owners, closeness)`
  (batched; the caller says who is a friend), `Identity::visible_birthdays(viewer, owners)`,
  `set_birthday_audience`, `audience_of`.
- **プロフ帳** (`extras`): `search_terms(core, ids, &locked)` (public fields of
  unlocked accounts only, for search documents), `Extras::load(..).view(&Viewer)`,
  `reaches(visibility, circle, &Viewer)` (an allowlist: unknown values reach only
  the owner), `tag_key`.
- **Moderation**: `Identity::extras_for_moderation(user_id)` returns the プロフ帳
  as far as it reaches anybody, with its audiences, never "only me" fields or
  hidden cards. Not an RPC: [admin](admin.md) calls it from
  `ModerationService.GetReportedProfile` for an open case and records
  `case.profile_viewed`.
- **Audiences** come from [social](social.md) through two `ProfileExtension`
  hooks, `audience_tie` (friend, follower or other; locked; close friend;
  circles) and `locked_among`, which the server wires to
  `tokuly_social::graph` (`crates/server/src/bridges.rs`).
- **Sessions**: `Identity::create_session` asks the access blocks itself; `create_session_with` takes the `Admitted`
  that `Identity::admit` returned, and a `SessionOrigin { mfa, added_by_switch }`.
- **Access blocks** (`access_blocks`): `create_on`, `lift_on`, `list` and `forget_ended_on` for [admin](admin.md), which
  records who did it in the same transaction.

- **What a session may do** changes with its account and is looked up for
  every request; whoever changes it says so after the commit, see below.

## What a session may do

An access token names its account and its session (`sub`, `sid`) and nothing
else. Whether the session was revoked, the account's roles, whether it is too
young or has yet to confirm its address are looked up for every request
(`tokuly_core::session_state`), so a change holds from the next request on, in
every process, without a new token.

- **Records.** Three, in Valkey, read in one round trip:
  `auth:session:<session>` (whose it is, revoked or not),
  `auth:account:<account>` (roles, until when it is too young, address
  unconfirmed) and `auth:cut-off` (the instant of the last `sessions
  revoke-all`: every session made by then is revoked, which its UUIDv7 ID
  tells). A record of another account than the token's is refused, and one that
  lacks a field is read from the source again.
- **Source.** The database (`identity::session_source`, registered with
  `Tokens::register_source`; the cut-off is the one row of `session_cut_off`).
  A record that is not there is read from it and kept for 15 minutes, as long
  as an access token. An account that is suspended or gone has none, so all its
  sessions are refused, also one made by a sign-in that raced the ban. Requests
  that miss the same record share one read, and a process has at most 8 reads
  open at a time.
- **Changes** forget the record after the commit; the next request reads what
  is true. A function that changes what a record says on the caller's
  transaction returns `AccountChanged` or `RevokedSessions` (`#[must_use]`);
  whoever commits hands it to `Identity::account_changed` or
  `Identity::sessions_revoked`. A test reads the sources for statements that
  change one without such a proof. A birthday needs no change: the record says
  the instant.
- **No old record comes back.** `tokuly_core::cache::ReadThrough` keeps a
  generation beside each value: a reader stores what it loaded only if nobody
  changed it since it began. Friend lists (`social::idcache`) and the verdicts
  on API tokens (`dev::verify`) are kept the same way.
- **Without Valkey** (no answer within 50 ms) every request asks the database.
  An invalidation Valkey does not take is logged, counted
  (`tokuly.cache.invalidations.missed`) and tried again in the background,
  every 5 s at the latest, until it is taken; one that is lost with its process
  holds for at most 15 minutes. `sessions revoke-all` works without Valkey and
  then asks to be run again once it is back; when Valkey is there but refuses
  the write, it fails, with everything revoked in the database. Without the
  database as well (2 s) every session is refused with `SESSION_UNVERIFIABLE`
  (`unavailable`: the apps keep the session and try again).
- **Pages of other sites.** A request whose `Origin` is outside the allowed list
  (the public URL, `TOKULY_CORS_ORIGINS`, this machine's pages in development)
  never counts as a session: its cookies are not looked at, and a session token
  or an RPC that takes a session is refused with `ORIGIN_NOT_ALLOWED`
  (`tokuly_core::auth::auth_middleware`). CORS answers every origin, with
  credentials only for the list, so an application's page calls the API with its
  API token. A request without an `Origin` (an app, a server) is not concerned.
- **What lasts longer than a request** asks the same question again: a stream
  every 30 s, a realtime connection every `revocation_check` (10 s). It ends
  when the session is refused, its account is held back, or (a stream) lacks a
  role it was opened with.

## Events

All are written in the transaction of the change (the outbox).

Emitted:

- `identity.user.created` — a person signed up (never a bot). Carries `handle` and `invite_code`.
- `identity.user.birthdate_given` — an account without a birthdate gave one
  (`SetBirthdate`), it changed or a change of it began or stopped waiting
  ([changing a birthdate](#changing-a-birthdate)). `minor`: under 18, by the stricter date. End nothing that others
  have with the account.
- `identity.birthdate.asked` — the person asked for a change that a moderator decides; the moderation console opens
  the case. Carries the request's ID, no dates.
- `identity.user.updated` — the account's public face changed (profile fields,
  verified badge, プロフ帳); search rebuilds its document.
- `identity.user.status_changed`, `identity.user.privacy_changed` (a privacy
  setting got another value, who sees the birthday included, also when plans
  changed it), `identity.user.email_verified` (verification, a password reset that confirmed
  the address, change or undo of a change).
- `identity.user.deleted` — the account was erased: every domain removes that
  user's data.
- `identity.user.banned` / `.unbanned`.
- `identity.user.password_changed` — the account has another password: changed, or
  reset by mail (`password::replace`, the one way to store it). Not at sign-up, nor
  when the account is erased. The API tokens made under the one before go
  ([dev](dev.md#events)); the sessions are ended by the change itself.
- `identity.user.recovery_codes_revoked` — the two-step recovery codes stopped
  working (`tokuly rekey --forget-recovery-codes`, a leaked secret).

**A suspended account's way to appeal, and to be deleted** (`appeals.rs`). `SignIn` (password or passkey) refuses a suspended account with
`ACCOUNT_BANNED` only once it has shown that it is theirs, second factor included, and then carries the detail
`AccountSuspended.appeal_token`: sealed, valid for an hour, bound to this suspension. It is no session. It opens admin's
`DecisionService` ([admin](admin.md#behaviour)), `RequestAccountDeletion` and `CancelAccountDeletion`, and nothing else;
each of them asks `Identity::caller_or_suspended` whom the call is about. Clients keep it in memory only.

The deletion goes by everybody's rules: the password where the account has one, the same grace period, and the erasure on
its date, suspended or not. A suspension that is lifted meanwhile leaves the date as it is. The refused sign-in
(`AccountSuspended`) carries what the page needs for it: the handle, whether there is a password, and the date where the
deletion was asked for. Every answer that says the date (`Me`, `AccountSuspended`, `RequestAccountDeletionResponse`) says
in `server_time` when it was given: the days that are left are counted from that, not by the device's clock
(`onServerTime` of `createApi`, `deletionDaysLeft` of `@tokuly/core/settings`). A session handed to another tab of the
browser carries it on, with the time it came at by the device's clock.

Consumed:

- `identity.user.banned` (durable `identity-sessions`) — every session the
  account had when it was banned is revoked and its access tokens refused at
  once, parked sessions on other devices included (`Identity::sign_out_banned`);
  whoever banned does this right after the commit too, the event makes it at
  least once. Sessions made after the ban are left alone.
- `identity.user.deleted` (`identity-sessions`) — dead letters mentioning the
  account are removed (`Core::erase_dead_letters_about`,
  [dead letters](../develop/backend/cross-domain.md#dead-letters)).
- `identity.user.recovery_codes_revoked` (durable `identity-mail`) — the
  account's address is told, with a link to the two-step settings, once per
  event.

## Background work

- Job `identity.export` — builds the personal data archive (the account, the
  プロフ帳 with its audiences, settings, sessions with their switch marks, every
  domain's exporter) and mails a link to accounts with an address. The archive
  can be downloaded for 7 days; `ListDataExports` shows each request's state and
  hands out a fresh link meanwhile.
- Job `identity.link_mail` — mails one link (address verification, address
  change, password reset, undo of an address change). The token's row and the
  job are written in the transaction that causes them. A link that was used,
  replaced or made void while its mail waited is not sent, nor one that confirms
  an address the account has left or that somebody else has meanwhile.
- Job `identity.password_reset` — looks for the account behind an address that
  was entered under "forgot password" and queues its link. The request queues it
  for every address, so that neither its answer nor its time tells whether the
  address has an account; `ChangeEmail` does the same work for an address that
  is taken. Where a link was made since the request, by an earlier run of
  the job or for a second request, it makes no other, which would void that one.
- Job `identity.profile.links` (`{ user_id }`) — fetches the account's profile
  links that are due through `tokuly_core::egress` and marks a link verified
  while the page has an `<a>` or `<link>` with `rel="me"` pointing at
  `<public url>/u/<handle>` or `/@<handle>`. Limited per account and day;
  queued in the transaction that changes the links or the handle, by
  `RecheckProfileLinks` and by the timer `identity.profile.recheck`, every six
  hours, for links that are due. One job per account; a run looks only at links
  that are due, so running it twice fetches nothing twice. A page that could not
  be asked (no answer in time, a dropped connection, 408, 425, 429, 5xx:
  `FetchError::may_pass` of `tokuly_media`, the same as for link previews) says
  nothing: the mark stays, and a second job (`{ user_id, again }`) looks again
  after 10 minutes and then after growing waits, or as long as `Retry-After`
  asks. A page still without an answer a day after the first failure
  (`failing_since`) loses the mark. A host that is down is
  [left alone](media.md#sites-that-cannot-be-asked), but for the look a mark hangs on.
- Hourly timer — erases accounts whose deletion grace period ran out (the
  プロフ帳 and its uploads included) and emits `identity.user.deleted`; removes
  dead letters about accounts erased in the last day that were buried after the
  event was handled.

## Settings

`TOKULY_REGISTRATION_OPEN`, `TOKULY_REGISTRATION_INVITE_ONLY`, `TOKULY_GUEST_VIEWING` (`auto`, `on`, `off`),
`TOKULY_REQUIRE_VERIFIED_EMAIL` (`auto`, `on`,
`off`), `TOKULY_CHALLENGE` (`off`, `pow`), `TOKULY_CHALLENGE_WORK`, `TOKULY_MIN_AGE`, `TOKULY_SESSION_DAYS` (also the
lifetime of the parked-accounts cookie), `TOKULY_DELETION_GRACE_DAYS`,
`TOKULY_SPOTIFY_*` (now playing and pinned songs; off when empty),
`TOKULY_DEVICE_ACCOUNT_LIMIT`, `TOKULY_ACCOUNT_SWITCH_MFA_HOURS`, `TOKULY_TERMS_VERSION` and
`TOKULY_PROFILE_LINKS_ALLOW_LOOPBACK` (development only; refused in
production). Defaults are in `tokuly.example.toml`.
