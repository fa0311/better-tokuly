# Mini apps

A mini app is the web page of a developer-platform application, opened inside Tokuly from a card
in a conversation. It runs in a sandboxed frame (a web view on the phone). A message bridge gives it what
needs no account data (who opened it, friends they pick, where they are this once, a card back to the chat or thread) and authorises it by
OAuth; with the access token it then calls the same API as every other application.

| Part | Where |
| --- | --- |
| Manifest, review, consent | crate `tokuly-dev` (`mini_apps.rs`, `mini_app_consents.rs`), migrations `2401_dev_mini_apps.sql`, `2408_dev_developer_mode.sql`, `2409_dev_mini_app_store.sql`, `2410_dev_mini_app_adults_only.sql`, `2411_dev_mini_app_decisions.sql`, `2412_dev_mini_app_consents.sql`, `MiniAppService` and `MiniAppReviewService` in `tokuly.dev.v1` ([`docs/domains/dev.md`](../domains/dev.md)) |
| Bridge messages and SDK | `@tokuly/miniapp` (`/protocol` for the messages, `/api/<domain>` for the typed clients of the API) |
| Host logic shared by the apps | `@tokuly/core/miniapps` |
| Web host | `apps/web/src/features/miniapps` (`/miniapps`, `/miniapps/<id>`, `/miniapps/<id>/about`, `/admin/mini-apps`); the manifest form is on `/developers/apps/<id>` |
| Mobile host | `apps/mobile/src/features/miniapps` (the same pages), `patches/react-native-webview@14.0.1.patch` |
| Sample (割り勘, split the bill), development only | `apps/miniapp-sample` |
| Samples built the way an outside developer builds: 日程調整 (find a date) and ぴったり5秒 (a small game) | `apps/miniapp-dates`, `apps/miniapp-five` |

## Making one

From an empty folder to a page inside Tokuly that calls its API. Here Tokuly is `https://tokuly.example`; put the
address of the one you use in its place. You need an account there and Node.

### Installing the SDK

The SDK is one package, attached to each [release](https://github.com/fa0311/better-tokuly/releases) of Tokuly.
Take it from the release your Tokuly runs: `<tag>` is that release, `<file>` the
`tokuly-miniapp-….tgz` among its files. It will be on npm later.

```sh
mkdir my-mini-app && cd my-mini-app && npm init -y
npm install --save-dev vite
npm pkg set scripts.dev="vite" scripts.build="vite build"
npm install https://github.com/fa0311/better-tokuly/releases/download/<tag>/<file>
# with pnpm: pnpm add https://github.com/fa0311/better-tokuly/releases/download/<tag>/<file>
```

The same package is on GitHub Packages as `@fa0311/tokuly-miniapp` (GitHub names a package after the
repository's owner). GitHub asks for a sign-in there even to read: a
[personal access token](https://docs.github.com/en/packages/working-with-a-github-packages-registry/working-with-the-npm-registry#authenticating-to-github-packages)
with `read:packages`, in `NODE_AUTH_TOKEN`. Installed under its own name, the imports below stay as they are:

```sh
printf '%s\n' '@fa0311:registry=https://npm.pkg.github.com' '//npm.pkg.github.com/:_authToken=${NODE_AUTH_TOKEN}' >> .npmrc
npm install @tokuly/miniapp@npm:@fa0311/tokuly-miniapp@<version>
```

### The page

`vite.config.mjs`. Tokuly frames the page without an origin of its own, so its server lets every origin load it:

```js
export default { server: { host: "127.0.0.1", port: 5173, cors: { origin: "*" } } };
```

`index.html`:

```html
<!doctype html>
<meta charset="utf-8" />
<p id="hello"></p>
<button id="load">My plans</button>
<ul id="plans"></ul>
<script type="module" src="/main.js"></script>
```

`main.js`:

```js
import { connect, reasonOf } from "@tokuly/miniapp";
import { PlanService } from "@tokuly/miniapp/api/plans";

const hello = document.getElementById("hello");
const tokuly = await connect({ hostOrigins: ["https://tokuly.example"] });

document.getElementById("load").addEventListener("click", async () => {
  try {
    const session = await tokuly.authorize(["plans:read"]); // the person is asked, the first time
    const { plans } = await session.client(PlanService).listPlans({});
    document.getElementById("plans").replaceChildren(
      ...plans.map((plan) => Object.assign(document.createElement("li"), { textContent: plan.title })),
    );
  } catch (error) {
    hello.textContent = `${reasonOf(error)}: ${error.message}`;
  }
});

const me = await tokuly.getProfile();
hello.textContent = `Hello, ${me.name}!`;
```

Start it with `npm run dev`.

### Opening it in Tokuly

1. On `https://tokuly.example/developers/apps`, register an application. As 「アプリの種類」 (Kind of app) choose
   「デバイスで動くアプリ」 (Runs on the device): it has no client secret, and this page has no server to keep one. The form also wants a
   redirect URI and a permission. A mini app uses neither: `https://example.com/callback` and `identity` 「読む」 (Read) will do.
2. On its page, under 「ミニアプリ」 (Mini app), turn on [developer mode](#developer-mode), enter the launch URL
   `http://127.0.0.1:5173/`, tick `profile`, set `plans` to 「読む」 (Read), and save.
3. Open the draft. Tokuly asks for your name and picture, then, when you press the button, for your plans.

To publish it, put the built page (`npm run build`, in `dist`) on an `https` address whose server sends
`Access-Control-Allow-Origin: *`, make that the launch URL and submit it for [review](#review).

Every service of the API has a client under `@tokuly/miniapp/api/<domain>`; the RPCs, their scopes and their errors are in the
reference at `https://tokuly.example/docs/api`. Without the SDK, a page speaks the [bridge messages](#bridge-messages)
and [redeems the code](#authorising) itself.

### When a call is refused

`reasonOf(error)` is one of these, another reason of the [bridge](#bridge-messages), or an error the RPC's reference names.

| Reason | What it means, and what to do |
| --- | --- |
| `NOT_IN_TOKULY` | The page is not inside Tokuly, or `hostOrigins` does not list the Tokuly it is in. |
| `PROTOCOL_MISMATCH`, `CLIENT_OUTDATED` | The SDK is older than this Tokuly. Install the one of its release and build again. |
| `SERVER_OUTDATED` | The SDK is newer than this Tokuly. Install the one of its release. |
| `SCOPE_NOT_REQUESTED` | The manifest does not name the scope. Add it and save; an approved mini app needs a new review. |
| `CONSENT_DENIED` | The person said no, to a scope or to giving their position. Go on without it, and ask again only when they press the button again. |
| `INVALID_REQUEST` | A field breaks a rule, and the message says which: a card with more than three buttons, a label over 30 characters, a path that is not on your origin. |
| `CANCELLED` | The person closed a picker or the share sheet. Nothing to tell them. |
| `POSITION_UNAVAILABLE` | `getCurrentPosition` was allowed, but there is no position: the device or its settings give Tokuly none (the person was told how to change that), or it does not know where it is. Go on without it, or let them pick the place. |
| `NOT_IN_CONVERSATION` | `shareCard` needs somewhere to post: a chat, or a community's thread the person may reply in. The page was opened from elsewhere, as a draft is. `launch.inConversation` says it from the start. |
| `BUSY` | Another sheet is open, or the person said no a moment ago. |
| `TOKEN_REFUSED` | The code was not redeemed: its 60 seconds ran out, or the application has a client secret and its server has to redeem it. The message says which. |
| `INSUFFICIENT_SCOPE` | The token lacks the RPC's scope: name it in `authorize`. A drop that has coins takes `wallet:write` besides ([below](#drops-with-coins-in-them)). |
| `OWN_TOKEN_REQUIRED` | No application's token may do this, only a session or a token the person made themselves. |
| `SESSION_REQUIRED` | No token may do this, only the person in Tokuly ([what stays closed](#scopes-and-consent)). |
| `TOKEN_INVALID` | The token ran out, or [the consent it came from ended](#scopes-and-consent) or lost a scope it carries. A typed client authorises again by itself; after `session.fetch`, call `authorize`. |
| `RATE_LIMITED` | Too many calls in a short time. Wait, then try again. |

`pay` adds four: `PAYMENT_DECLINED` (the person closed the sheet: a no), `INSUFFICIENT_COINS`, `SPENDING_LIMIT` (the
limit the person set themselves; no number comes with it) and `PAYMENTS_OFF` (this Tokuly takes no payments to applications).

The browser's console names two more:

- **"blocked by CORS policy" for your own files**: your server does not send `Access-Control-Allow-Origin: *`.
- **The same for Tokuly's API**: the request asked for credentials. Call it without cookies (`credentials: "omit"`); the
  token says who it is.

## Where the person is

```js
const { latitude, longitude, accuracy } = await tokuly.getCurrentPosition(); // from a button: Tokuly asks each time
```

One call, with no scope, no token and no server: Tokuly shows its own sheet, and on a yes reads the device's position and gives
that one reading to your page (`accuracy` in metres, `timestamp` in milliseconds, as the browser's Geolocation API has them).
Every call asks again. `navigator.geolocation` itself is closed to a mini app.

The scope `geo:read` is something else: with it the [API](#authorising) gives what Tokuly has, the places and the positions
people share on its map. `getCurrentPosition` is the device's own position at that moment, which Tokuly neither keeps nor
sends to its server, also for a person who shares nothing on the map.

## Drops with coins in them

With `geo:write` a mini app opens the [drops](../domains/geo.md#drops) that lie where the person is. One that still has a gift of coins
for them takes `wallet:write` besides: the coins arrive in the person's earnings, as when they open it on Tokuly's map. Without it
`OpenDrop` answers `INSUFFICIENT_SCOPE`, and the drop stays sealed with its coins. You see it before you ask: `drop.gift.state` is
`DROP_GIFT_STATE_THERE` while there are coins. How many arrived is told with `wallet:read`, which `wallet:write` includes.

## Selling something

Name `wallet:write` in the manifest. The page asks for the coins; the person pays on Tokuly's own sheet:

```js
const order = await (await fetch("https://shop.example/orders", { method: "POST" })).json(); // your server's own record
const { id } = await tokuly.pay({
  amount: 100, // coins
  title: "Golden theme", // what the person reads, on the sheet and in their coin history
  reference: order.id, // yours: up to 200 characters, which Tokuly does not read
  idempotencyKey: order.id, // the same key is the same payment, so a retry never charges twice
});
await fetch(`https://shop.example/orders/${order.id}/paid`, { method: "POST", body: id });
```

**Hand it over from your own server, never on the word of the page**, which anybody can change. The server asks Tokuly:

- `GetAppPayment` with the person's token of your application ([with a server](#authorising)) or a personal token of yours:
  `state` is `APP_PAYMENT_STATE_PAID`, `app_id`, `amount` and `reference` are those of the order, and `trial` is not
  set. Or
- the webhook `app_payment.paid`, with the same checks, which arrives also when the page was closed before it heard the
  answer.

Hand over once per payment `id`: both can tell you of the same one. What reaches your earnings is the amount minus the
platform's fee, rounded down. The payments of an application are listed on its page under `/developers/apps`, where you also give one
back, whole; `app_payment.refunded` tells your server. A payment names the payer by their ID for your mini app. How the
server keeps all this: [payments](../domains/dev.md#payments).

**Try it in your draft**, with developer mode on: there a payment is a trial. The sheet says so, and everything goes as it
would (the answer of `pay`, `GetAppPayment`, the webhooks, giving it back), but no coins move, whatever your balance. A
trial has `trial: true` in `GetAppPayment` and in the data of the webhook, and a `net` of 0: have your server look at it
before it hands over or counts anything, since no coins were paid. The page is not told: `pay` answers as for a payment.
In the approved mini app its owner cannot pay (`INVALID_REQUEST`).

### Without a mini app

Payments are for every application, also one that lives on a website or a phone. Ask for `wallet:write` with the
[OAuth flow](../domains/dev.md) as for any scope, then, for each payment:

1. Your server calls `RequestAppPayment` with the person's token: `amount`, `title`, `reference`, `idempotency_key` as
   above, and `redirect_uri`, one of the redirect addresses your application registered, exactly as registered (any port
   of a loopback address). Another one is refused (`REDIRECT_URI_MISMATCH`).
2. Send the person's browser to `confirm_url` from the answer, Tokuly's page for this payment. They see what a mini app's
   sheet shows, and pay or not. They have 15 minutes.
3. They come back to your address with `payment_id` and `payment_state` (`paid`, `declined`, `expired` or `refunded`) added
   to its query. Anybody can type such an address: use it to know which payment to look at, check that it is one this
   person was asked for, and [hand over](#selling-something) on `GetAppPayment` or the webhook only. Not everybody comes
   back, so do not wait for it.

Without `redirect_uri` the page leads nowhere and tells the person to go back to your application themselves: for a
program without a browser, which shows `confirm_url` as a link or a code. A trial is a mini app's only; an application's
owner cannot pay themselves (`OWN_APPLICATION`), so try it with a second account.

## Review

```
SetMiniAppManifest ─▶ draft ─SubmitMiniApp─▶ in review ─ReviewMiniApp─▶ approved (draft copied to live)
       ▲                                         │                   └▶ rejected (note to the owner)
       └──────────── any edit: a new revision, back to draft ◀───────┘
       ▲                                                             TakeDownMiniApp
       └──────────── any edit ◀── taken down (no live copy, reason to the owner) ◀── approved
```

- A manifest is a name (1-30 characters), a line about it (up to 200 characters, may be empty), an
  icon, a launch URL, the [scopes](#scopes-and-consent) it asks for and its [commands](#commands). People open the approved copy (`live`); an edit makes a new draft revision and the approved
  copy keeps running until that revision is approved.
- A moderator decides on the revision they read (`REVIEW_OUTDATED` when it changed or was decided
  since; one decision wins when two are made at once) and never on their own application
  (`OWN_APP`). Rejecting needs a note. The owner is notified (`dev.mini_app_reviewed`).
- Review pins the name, the line, icon, launch URL, scopes and commands, not what the server at that URL serves: it
  can change its pages at any time, a fake sign-in form included. People report a mini app from
  its page's menu (`SUBJECT_TYPE_APP`); moderation takes the application down.
- The console (`/admin/mini-apps`) has three lists: waiting, live and taken down (`ListMiniAppReviews`),
  searched by name. Each shows what the mini app may be given in the words people agree to, marks the
  sensitive scopes and any scope an update adds, and has the last ten decisions with who made them. The owner reads each
  reason, not who decided.
- A moderator takes one mini app down (`TakeDownMiniApp`), with a reason. Nobody opens it, an update
  under review is abandoned, and what people allowed it ends with [its tokens](#scopes-and-consent). The
  owner is notified (`dev.mini_app_taken_down`) and may submit a changed manifest; approved again, it
  asks people again, and no token of the mini app from before works. A page that is open at that moment
  stays until it is closed, and the server hands it nothing more. The application's other uses go on: taking down all of it is moderation's
  (`SUBJECT_TYPE_APP`).
- Decisions stay with the application (`dev_mini_app_decisions`): taking the mini app out and putting
  it back does not clear them, nor the adults-only mark.
- A mini app goes with its application: unusable while the application is disabled by moderation
  or its owner is suspended, deleted with it. The owner can take it out of Tokuly
  (`DeleteMiniApp`) unless moderation disabled the application.
- Launch URLs are `https` on a domain that is not Tokuly's or under it. A draft may also be on
  the developer's own machine ([developer mode](#developer-mode)); such an address is not
  submitted (`LAUNCH_URL_LOCAL`), except where `TOKULY_DEV_MINI_APP_ALLOW_LOOPBACK` is set
  (development and tests, refused in production).

### From a script

A build can put the manifest up and submit it by itself, with a personal token of the developer's. Make one at
`https://tokuly.example/developers/tokens` with the permission `dev:apps` alone and give it to the build as a secret. It
reads your applications and bots, changes bots, and changes and submits manifests; it cannot change redirect URIs, delete
anything or see a secret. A deploy tool or CI service that is an OAuth application asks for the same permission and calls the
same RPCs with the token of whoever allowed it.

```sh
#!/bin/sh
# TOKULY_TOKEN: the personal token. APP_ID: the application's client ID.
set -eu
api=https://tokuly.example/api

call() { # method, JSON request
  curl --fail-with-body --silent --show-error "$api/tokuly.dev.v1.MiniAppService/$1" \
    -H "Authorization: Bearer $TOKULY_TOKEN" -H 'Content-Type: application/json' --data "$2"
}

call SetMiniAppManifest "$(jq -n --arg app "$APP_ID" '{
  appId: $app,
  name: "Split the bill",
  description: "Who owes whom after a trip",
  launchUrl: "https://split.example/app",
  scopes: ["profile", "plans:read"],
  commands: { commands: [{ name: "split", description: "Split a bill with everyone", path: "/" }] }
}')" >/dev/null
call SubmitMiniApp "$(jq -n --arg app "$APP_ID" '{ appId: $app }')" | jq -r .review.state
```

It prints `MINI_APP_REVIEW_STATE_IN_REVIEW`. Every run makes a new revision and takes back a review under way, so run it when
the manifest changed, not on every build. What is left out stays as it is (the icon, `adultsOnly`, `commands`; an empty list of commands removes them); a refusal has its reason in the
header `x-tokuly-error` and in the body. `GetMiniAppReview` tells later what the review decided.

## Developer mode

The owner of a mini app opens its draft before any review, on `http://localhost:<port>` or a
loopback address of the machine they build on, without a tunnel. The switch is on
`/developers/apps/<id>` (`SetDeveloperMode`) and holds for the whole account.

- Only the owner, and only while the mode is on (`DEVELOPER_MODE_OFF`): to anybody else, staff
  included, a draft does not exist (`MINI_APP_NOT_FOUND`). The calls of the bridge say which copy
  is open (`draft`), and the server checks it on each of them.
- The draft runs in the same frame, with the same scopes, sheets and limits as an approved mini
  app. What the owner grants it is kept apart from what they granted the approved copy.
- It opens at `/miniapps/<id>?draft=1&o=<origin>`; only that address lets a page frame a local
  origin. The browser may ask before a page reaches the person's own machine; Safari refuses
  `http://localhost` inside an `https` page.
- It is opened from its developer's page, where nothing is posted, so `shareCard` answers `NOT_IN_CONVERSATION`.
- Its [commands](#commands) are tried under the same switch: the field there takes `/name the rest` as a chat does, and opens
  the draft with it.
- Not beside a Tokuly on the same host: cookies know no port, so its server would be sent
  Tokuly's. With Tokuly on `localhost`, use `127.0.0.1`.
- In the app the same link opens the draft in the native screen, where `localhost` is the phone.

## Cards and the store

A card is one of two things:

- **A card the mini app shared** (`shareCard`), in a chat message and in a thread or a reply of a community: a structure
  of its own (`common.v1.MiniAppCard`) with the application, a `title`, a `text`, the `path` it opens and up to three
  `buttons`.
- **A link** somebody wrote or pasted, `<web origin>/miniapps/<app id>[?p=<path>]`, there or in what a person says on
  their profile (the bio, and the long one and the links of the プロフ帳, where the list of links counts as one text): the
  first one of a text is drawn as the mini app's card (`MiniAppLinkCard` on the web, `MiniAppCard` in the app; which links are one says
  `@tokuly/core/miniapps`). Cards shared before there was the structure are such texts.

### Buttons

```ts
await tokuly.shareCard({
  title: "カラオケ",
  text: "3/3（水）",
  path: "/?day=3",
  buttons: [
    { label: "行ける", path: "/?day=3&answer=yes" },
    { label: "行けない", path: "/?day=3&answer=no" },
  ],
});
```

Pressing a button opens the mini app like the card does, at the button's own path, from the same place. The page
reads in `launch.path` what was pressed. Nothing is sent anywhere before that, so a page without a server can use them;
what the press means is for the page to do, or to ask, once it is open.

- Up to three, one under the other: what a card holds in a narrow chat. A label is one line of 1 to 30 characters, as a
  mini app's name; a path follows the card's rules.
- Whoever may not open the mini app sees the card's words without its buttons. The card has its full room from the
  start, and keeps it (`cardOffer` of `@tokuly/core/miniapps`; `CardFace` in each client).
- With the API a token posts the same card: `mini_app_card` of `SendMessage`, `CreateThread` and `CreateReply`, in place of
  the text or the body (`MESSAGE_CONTENT_CONFLICT`, `MINI_APP_CARD_INVALID`).
- The server writes the card's words and its link as the message's text (a post's body): that is what search,
  notifications, exports and clients that do not know the structure read. A report and a community's word filter read the
  buttons too. The card's words mention nobody.
- Editing the text puts the new text in the card's place. Forwarding keeps the card.

### Opening one

- The card of a link has its room (that of every link's card) while it is read. A mini app the viewer cannot open
  (taken down, not approved, for adults only) has the plain card of its address there, without its name; opening that
  says why.
- A mini app has a **place** when it was opened where something can be posted (`MiniAppPlace` of `@tokuly/core/miniapps`):
  the conversation, from a card or a command in a chat; the thread, from one in a community's thread, in a reply or in
  its reply field. `shareCard` posts there: a message in the chat, the person's reply in the thread. The page makes the same call in
  both, and is told of both as `inConversation`.
- Opened from the store or a profile, or from a thread the person may not reply in (not a member, locked, gone), it has none,
  and `shareCard` answers `NOT_IN_CONVERSATION`. Closing it leads back to where the card was.

Opening it loads `/miniapps/<id>?p=<path>&c=<conversation>&o=<approved origin>`. From a thread `t=<thread>` stands in
place of `c`; from anywhere but a chat `b=<page>` is the page to come back to.

- The page's Content-Security-Policy makes `o` (a bare `https` origin) its only `frame-src`.
  The page frames the mini app only after `GetMiniApp` confirmed that origin and reloads itself
  with the right one when they differ, so a hand-made `o` allows a frame nothing ever loads.
- The frame shows the launch URL, or the card's path on the same origin.
- **A page that does not come.** A frame begun while the device has no network (`navigator.onLine` is `false`, which is
  certain) has the offline words and "Try again" in its place, and is begun again once the network is back; a page that
  speaks over the bridge all the same is shown. Nothing else tells the page around it that the mini app's server does not
  answer: Chromium fires `load` for its error page as for any page, Firefox and WebKit fire nothing, and the timing entry
  has no status. Not every mini app speaks (a page without the SDK need not), and a request of our own to its address
  also fails for a page that answers with `Cross-Origin-Resource-Policy`. So there the browser's own error page stays,
  with Tokuly's bar over it (back, and "Reload" in the menu); nothing is called failed for being slow. The app's web
  view does tell, and there the page says so ([in the mobile app](#in-the-mobile-app)).

`ListMiniApps` lists the approved mini apps people can open, most recently approved first, and
leaves out an application that is taken down or whose owner cannot use Tokuly. Two places show it:

- **The store**, `/miniapps`, from the button in the chat list's header: the person's own mini apps
  first, then all of them, with a search by name.
- **The picker** of a chat's 「＋」→「ミニアプリ」: the one picked is sent as its link alone
  (`miniAppMessage`).

Any token reads the store too (`ListMiniApps`, and `GetMiniApp` for one of them), for a directory or a launcher. Every
token gets the same answer, whoever it acts for: no mini app for adults only (`MINI_APP_NOT_FOUND`, its owner's token
included), no draft, no regard to blocks, and nothing of what the person allowed or opened. `ListMyMiniApps` and
everything that opens or allows one take a session.

A mini app's page, `/miniapps/<id>/about`, says what it is, who made it, the site it opens and, in
words, what it may be given: the scopes of the approved copy, and whether the person allowed them.
From there it is opened, sent to a chat or removed.

- A person's own mini apps (`ListMyMiniApps`) are those they opened or allowed something, the last
  opened first. `OpenMiniApp` records the opening of an approved copy; a draft is never recorded.
- `RemoveMiniApp` takes it off that list and withdraws every grant they gave it, so it asks again if
  it is opened again. Cards already in conversations stay.
- What a person opened is theirs alone: it is in their data export and goes with their account. The
  developer is not told.

## Commands

A command opens the mini app from the field of a chat or the reply field of a community's thread. Name it in the manifest and read `text` in the page; no webhook
and no server of yours is needed.

| Field | |
| --- | --- |
| `name` | 1-32 lower-case letters, digits and `-`; what people type after the `/`. No two of a mini app are the same. |
| `description` | 1-100 characters on one line, beside the name in the list the field offers. |
| `path` | The page it opens, on the launch URL's origin, as a card's: `/`, `/split?by=person` (up to 500 characters). |

A mini app has up to 10. They are on its page in the store and are [reviewed](#review) with the rest of the manifest.

```js
// `/split 3000` typed in a chat or a thread, with the command { name: "split", path: "/new" }, opens /new?text=3000
const text = new URLSearchParams(location.search).get("text") ?? "";
```

- **Who has it**: everybody who has the mini app among their own (they opened it once and did not remove it). Theirs are offered as soon as a
  `/` stands at the start of the text, on the web and in the app, by name and description, last opened first. One they cannot open (taken down, for adults only) offers nothing.
- **What happens**: choosing one, or sending `/name the rest`, opens the mini app with that chat or thread as its [place](#opening-one), so `shareCard` works. Nothing is
  posted by the command. What stands after the name comes as `text`, as it was typed, without the spaces around it; where nothing stands there, there is no `text`.
- **Two mini apps with one name**: the list shows both, and sending the text opens the one that was opened last.
- **Any other text is a message**: one that names no command of theirs is sent as it is, and so is one with a file, or with more than 500
  characters after the name, which no address would carry.
- **Where**: direct and group chats, where the chat's 「＋」 has 「ミニアプリ」, and the reply field of a community's thread. Not in a
  secret talk or a message request, nor where a new thread is written.

What a command is, is said once, in `@tokuly/core/miniapps` (`typedCommand`, `commandsFor`, `commandOf`, `commandHref`, `commandLine`); its rules are those of
`MiniAppCommand` in the proto.

## Adults only

A mini app is for adults only when its developer says so in the manifest (`adults_only`, reviewed
with the rest) or when a moderator marks it (`MarkMiniApp`), which holds at once, whatever the
manifest says, until a moderator takes it off; the developer is told (`dev.mini_app_marked`).

- Whether somebody is an adult is the answer of [the rule every kind of content has](backend/cross-domain.md#content-for-adults-only):
  under 18 and without a birthdate are the same.
- For them it is not in the store, the picker or their own list. Its address, its card and every
  call that opens it (a grant, handing over people, an authorization) answer `ADULTS_ONLY`; the
  screens say it in one line, without the name.
- Its owner always has it. Marking it (staff, or an approved update) ends what people under 18 and without a
  birthdate allowed it, and the tokens it holds for them, at once: a token given out before does not go on
  working. The mini app is told nothing about anybody's age, and no token can tell it from the store
  ([above](#cards-and-the-store)).

## Security model

- **Sandbox.** `sandbox="allow-scripts allow-forms"`: an opaque origin (no cookies or storage of
  any site, no access to the page around it), no top navigation, pop-ups or dialogs; `allow=""`
  grants no powerful features. `allow-same-origin` stays off, so everything a mini app fetches is
  a CORS request from origin `null`: its server answers with `Access-Control-Allow-Origin: *`
  and no credentials.
- **Pinned origin.** `frame-src` holds the approved origin alone, so neither the mini app nor
  anything it links to can turn the frame into another site.
- **Who is talking.** The host answers only messages from the frame's own window with origin
  `"null"`; the page itself, other frames and extensions are ignored. The SDK sends only to its
  parent, addressed by the origins the mini app lists in `hostOrigins`, and from the first answer
  on reads only that window's messages from that origin.
- **People.** The bridge never gives out Tokuly's user IDs or handles. Each person has an ID of
  their own per mini app, a keyed hash of the two IDs under the server secret
  (`GetMiniAppPeople`): stable for that mini app, unrelated across mini apps, new when the secret
  is replaced. Besides it a mini app gets a display name and a picture. Only friends can be
  picked (`PERSON_NOT_SHAREABLE`). With an API scope a mini app sees Tokuly's IDs, as every
  application does, and the consent sheet says so.
- **The code.** An authorization code is bound to the application, the PKCE challenge, the person's
  session and the origin the mini app was approved for, lasts 60 seconds and is redeemed once; used a second
  time, the token it led to ends as well.
- **The token.** It is held by the page alone, in memory: the sandbox has no storage. Without a
  client secret there is no refresh token, so what leaks from a page is worth one access token's
  lifetime at most. The API takes no cookie from another origin, so a page without a token is
  signed out there ([origins](../domains/identity.md)).
- **Sheets.** The mini app chooses when a sheet appears, so a button that hands something over
  (allow, give, send) works only after its sheet has been in front for a moment; after a "no" the
  mini app cannot open another for a few seconds (`QUIET_AFTER_NO_MS`). Once a button is pressed
  the sheet stays until the handover is done, and only the call it answers hears the result. One
  sheet at a time (`BUSY`).
- **Sharing.** A card is posted only after the person sends it from a sheet that shows it as it will be, its buttons
  included, and names the conversation or the thread, from their session into the place the mini app was opened
  from: as an ordinary message, by chat's rules, or as an ordinary reply, by the community's (who may reply, slow mode,
  the word filter). In an anonymous thread the sheet says that they reply under a nickname, and that a name written on the
  card can be read. In a chat the message ID is made once per request, so sending
  again after a lost answer posts once; a reply has no such ID, whoever writes it. Tokuly draws a card's buttons: a label is text, and its path stays on the mini
  app's origin.
- **The position.** `getCurrentPosition` is answered by the page or screen around the mini app, after a yes on Tokuly's
  sheet, each time (`PositionSheet`, `handPosition`): the frame has no Geolocation of its own (`allow=""`; the web view's is
  refused). One reading goes to the page that asked; it is not stored, not logged and not sent to Tokuly's server. Where the
  browser or the phone was never asked for its position, its own prompt follows Tokuly's sheet; where it was refused, the
  way to its settings.
- **Money.** A token with `wallet:write` spends through the same RPCs as any application's, within the
  person's spending limit. Paying the mini app's developer is another call, which the person confirms themselves
  in Tokuly's own sheet: [payments](../domains/dev.md#payments). The sheet shows the amount and title the server
  answered, not what the page sent. A sheet that goes away unconfirmed declines the payment, whether the person closed
  it, the frame went to another page or the mini app was closed; a yes already on its way still counts.
- **Answers and pages.** A call is answered only to the page that asked: once another page is in the frame, the
  sheet of the last one closes and its answer is dropped (`pageCalls`).

## Bridge messages

The bridge speaks [JSON-RPC 2.0](https://www.jsonrpc.org/specification) over `postMessage`. A
request is `{ jsonrpc: "2.0", id, method: "tokuly/<name>", params }`, answered once with
`{ jsonrpc: "2.0", id, result }` or `{ jsonrpc: "2.0", id, error: { code, message, data: { reason } } }`:
`code` is a number as JSON-RPC asks, `reason` the name a mini app reads. The `id` is a string or a
whole number and comes back unchanged. Methods live under `tokuly/`, so another JSON-RPC talker
in the same page is not mistaken for the bridge. Messages that are not requests of the bridge,
notifications (no `id`) and batches are ignored, not answered. `tokuly/hello` carries
`{ protocol: 2 }`, the version of the bridge the SDK speaks; a host that speaks another refuses it
with `PROTOCOL_MISMATCH`, so an old SDK and a new host fail at the first message, in words. The person is told too, once
each time the mini app is loaded: a toast says that it is made for another version of Tokuly. Its page stays. A new method does not
raise the version: a host without it answers `UNKNOWN_METHOD`, and the mini apps that do not use it go on. Nor does a
new field that may be left out: a host without it drops it (an older Tokuly shares a card without its `buttons`).

| Method (under `tokuly/`) | Needs | Result |
| --- | --- | --- |
| `hello` | | the path, the language, whether a card can be shared (`inConversation`), granted scopes, the client ID, the API's base URL and version |
| `getProfile` | `profile` | `{ id, name, avatarUrl }`: the mini app's ID for the person |
| `pickFriends` | `friends` | the picked people, as `getProfile` (`max` up to 20) |
| `getCurrentPosition` | a yes each time | `{ latitude, longitude, accuracy, timestamp }`: [where the device is](#where-the-person-is), one reading |
| `shareCard` | a chat, or a thread the person may reply in | a card (`title`, `text`, `path` on the mini app's origin, up to three `buttons` with a `label` and a `path` each) shared after the person confirms |
| `authorize` | the scopes it names | `{ code }`: an authorization code for `scopes`, bound to `codeChallenge` |
| `pay` | `wallet:write` | `{ id, state: "paid" }` once the person paid `amount` coins for `title` ([selling something](#selling-something)) |
| `close` | | the page goes back to where it was opened from |

Fields, limits and reasons (`INVALID_REQUEST`, `SCOPE_NOT_REQUESTED`, `CONSENT_DENIED`,
`CANCELLED`, `NOT_IN_CONVERSATION`, `BUSY`, `RATE_LIMITED`, `UNAVAILABLE`, …) are in
`packages/miniapp/src/protocol.ts`.

## Scopes and consent

A manifest names scopes of one catalogue (`ListMiniAppScopes`): every API scope an OAuth application can
have, and three of the mini app's own.

| Scope | What it opens |
| --- | --- |
| `profile` | the bridge's `getProfile` |
| `friends` | the bridge's `pickFriends` |
| `account` | a token that tells who the person is, by their ID for this mini app, and opens no RPC |
| `<domain>:read`, `<domain>:write` | the RPCs of that domain, as for every application; writing includes reading |
| `<domain>:<name>` (`live:broadcast`, `live:manage`, `dev:apps`) | what the domain's `write` leaves out; includes neither of the two |

- A call asks only for the scopes it needs and the person has not allowed yet: one sheet, in the consent screen's words, with the
  sensitive ones marked. A scope the approved manifest does not name is `SCOPE_NOT_REQUESTED`.
- **A たまり場 is a group since version 42 of the API**, and `spaces:*` reaches of it only the voice room, together with a scope
  of the group. An app that used `HangoutService` with `spaces:*` alone is told `INSUFFICIENT_SCOPE` until its manifest
  names the scopes below, its update is approved, and **each person has allowed it again**; nothing a person allowed
  before was widened for them.

  | What the app did | Now | Scopes |
  | --- | --- | --- |
  | list, read | `ConversationService.ListConversations`, `GetConversation`, `ListMembers`; `GroupInviteService.ListGroupInvitations`, `ListInvitedToGroup` | `chat:read` |
  | who is in the voice room | `GroupRoomService.ListGroupRooms`, `GetGroupRoom` | `spaces:read` and `chat:read` |
  | make, change, close | `ConversationService.CreateGroup`, `UpdateGroup`, `CloseGroup` | `chat:write` |
  | invite, answer, remove, hand over, go | `AddMembers`, `RemoveMember`, `SetMemberRole`, `LeaveConversation`; `GroupInviteService` | `chat:write` |
  | enter the voice room | `GroupRoomService.JoinGroupRoom` | `spaces:join` and `chat:read` |
  | step out of it | `GroupRoomService.LeaveGroupRoom` | `spaces:join` or `spaces:write` |
  | silence it | `GroupRoomService.SetGroupRoomMuted` | `spaces:write` and `chat:read` |

  `SpaceService.ListFriendsInRooms` and the card of a profile leave the rooms of groups out for a token without `chat:read`.
- What stays closed to every token stays closed here (`SESSION_REQUIRED`): the reference at `/docs/api` marks each such
  RPC, and [the developer platform](../domains/dev.md#behaviour) says why.
- **Two consents, one table.** What a person allowed an application on the consent screen (its website, say) and what
  they allowed inside its mini app are two rows of `dev_oauth_consents`, told apart by `kind`; what the owner allowed the
  [draft](#developer-mode) is a third. Every token and code names the one it came from, and a consent ends with exactly what was
  issued from it, in one transaction; what ends a mini app for everybody, or for everybody under 18, ends all of it
  [with one row](../domains/dev.md#where-an-access-ends), and the rows go in the background. Only the scopes of its own consent count: an application asks on the consent
  screen for what it registered, and in its mini app for what the manifest names.
- **One place to end it.** An application is listed once under `/developers/authorized`, with all it may do. Withdrawing
  there, in the mini app's menu or by removing it from the person's list ends every consent they gave the application.
- **Webhooks.** A token with `dev:write` sets up webhooks of its own consent, told only of what that consent covers;
  they end with it, and with the scope ([the developer platform](../domains/dev.md#webhooks)).

| What happens | What ends |
| --- | --- |
| the person withdraws the application | everything they allowed it, and every token, code and webhook |
| the mini app is taken down or deleted, or an approved update moves it to another origin (another party) | what people allowed the mini app, and what was issued from that; the website stays signed in |
| it is [marked adults only](#adults-only) | the same, for people under 18 and without a birthdate |
| an approved update no longer asks for a scope | that scope, in every consent for the mini app, and the tokens and codes that carry it (reading stays when only writing went); with `dev:write`, the webhooks; a consent with nothing left |
| an approved update asks for another scope | nothing: the person is asked for it when the mini app first needs it |
| developer mode is turned off | what the owner allowed the draft |

## Authorising

The authorization code flow with PKCE of every OAuth application (RFC 6749, RFC 7636); only the way the code
travels differs: over the bridge instead of a redirect, so there is no redirect URI.

```
page:   verifier, challenge = S256(verifier)
page  ─ tokuly/authorize { scopes, codeChallenge } ─▶ Tokuly ─ sheet, if something is new ─▶ AuthorizeMiniApp
page  ◀─ { code } ─
        POST <api>/oauth/token   grant_type=authorization_code, client_id, code, code_verifier
```

- **Without a server** (an application without a client secret) the page redeems the code itself and gets an access
  token and no refresh token. When it runs out, the page authorises again; no sheet appears while the person still allows the
  scopes. `tokuly.authorize(scopes)` of the SDK does all of this and gives typed clients.
- **With a server** (an application with a client secret) the server makes the verifier, the page passes the
  challenge to `tokuly.authorizeCode(scopes, challenge)` and the code to its server, which redeems it with the secret and
  gets a refresh token too.
- To know who is signed in, a server asks `account` and introspects the token at `POST /oauth/introspect`
  (RFC 7662, authenticated as the client). `sub` is the person's ID for this mini app, the bridge's `id`; Tokuly's
  user ID is not in the answer.
- The token endpoint and the API answer every origin, a frame's `null` among them (without credentials), and the
  reason of a refusal is readable there (`x-tokuly-error`).

## In the mobile app

The card opens a native screen: Tokuly's bar, the mini app in a web view, and the same bridge,
rules and sheets as native sheets. The SDK sends through `window.ReactNativeWebView.postMessage`;
the app answers by dispatching a message in the main frame, only while it shows the approved
origin.

- **A page that does not come** says so in the web view's place, with "Try again" (`PageFailed`); its developer reads
  the web view's reason under it. Begun again by itself once the phone is back online.
- **Pinned origin.** The page goes nowhere but the approved origin (`mayLoad`; not
  `originWhitelist`, which hands what it refuses to other apps). A page that still ends up
  elsewhere is taken down as soon as its address shows it. On Android the web view decides itself
  (`pinnedOrigin`, from the patch) and refuses a navigation JS does not answer in time
  (`refuseUnansweredLoads`). Embedded frames may load web pages and `about:blank`, `about:srcdoc`,
  `data:` and `blob:` documents while their parent stays on the approved origin; off-origin
  requests without a target frame (`window.open`) and custom URL schemes are refused.
- **Who is talking.** Any frame can reach `ReactNativeWebView`. A message counts only from the
  main frame (`isTopFrame`, which the patch adds) of the approved origin; where the web view
  cannot tell, nothing counts.
- **Nothing of the app.** Not its session or tokens; incognito, no third-party cookies, no files, no location of its own
  (`getCurrentPosition` of the bridge reads it in the app, with the location module of the map),
  no new windows, no camera or microphone (`mediaCapturePermissionGrantType="deny"`, which the
  patch makes work on Android too). Nothing is downloaded (`onFileDownload` is empty; on Android
  the patch keeps the URL from the system's download manager, which would fetch it with the
  site's cookies). The web views' data is emptied before one opens and after the last closes, as
  for web screens.

## Trying the samples

Turn on [developer mode](#developer-mode), save the address of the development server as the
launch URL and open the draft. The frame's origin is opaque, so the server sends
`Access-Control-Allow-Origin: *` (Vite: `server: { cors: { origin: "*" } }`).

```sh
pnpm --filter @tokuly/miniapp-sample start   # http://127.0.0.1:5180
```

Give 割り勘 the command `warikan` with the path `/`, and `/warikan 3000` opens it with that amount.

The sample's server lets `http://localhost:3000` and `http://localhost:53000` frame it; set
`TOKULY_MINIAPP_HOSTS` (comma-separated origins) for another web origin. To try it from a chat,
run the API with `TOKULY_DEV_MINI_APP_ALLOW_LOOPBACK=true`, submit it, approve it as a moderator,
and send `<web origin>/miniapps/<app id>` into the chat. The browser tests
(`apps/web/e2e/miniapps.spec.ts`, and `miniapp-pay.spec.ts` for its 「ジュースをおごる」 button, which pays its developer 50
coins for nothing in return; [`docs/develop/testing.md`](testing.md#web)) start the same
server.

### The samples and the SDK as a package

`apps/miniapp-dates` and `apps/miniapp-five` import nothing but the SDK, and are built with Vite. Neither has a
server: what a card has to remember is in its path. The card of 日程調整 has the buttons 「行ける」 and 「行けない」, and
it makes the day a plan through the API as a client without a secret, on request where the person is now
(`getCurrentPosition`). `pnpm --filter @tokuly/miniapp-dates dev` serves one (ports 5181 and 5182); `VITE_TOKULY_ORIGINS`
names the Tokuly it opens in, the local dev servers by default.

Inside the workspace `@tokuly/miniapp` is its source. What npm gets is built on packing (`dist`, through
`publishConfig`), and `packages/miniapp/scripts/outside.ts` packs it and builds the samples against the result in a
folder of their own: the package's own test does that, and `apps/web/e2e/miniapps-samples.spec.ts` opens them in
Tokuly. A release carries the same package ([`docs/agents/release.md`](../agents/release.md#what-a-release-carries)); a
change to the SDK's own code raises `version` in `packages/miniapp/package.json`. The API's clients inside it are those of the
release, so the files of two releases may differ under one version: an install names the release.
