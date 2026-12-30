# Mobile: rules every feature follows

What a feature of the phone app ([`apps/mobile`](../../apps/mobile/README.md)) must hold to
beyond its own screens: accounts, consent, tokens, what opens on the web, and builds. How a
feature plugs in is in the app's README; the app is the web made native, and what is web-only on
purpose is listed in [`product.md`](../product.md#web-only). Paths are under `apps/mobile/src/`.

## Accounts

Several accounts live on one phone (a main one, a 裏垢, a creator account), and one must never
speak, be seen or be notified as another. Every switch, added account and sign-out starts the
signed-in tree over (API object, realtime connection, query cache, navigation stack), like a
page load on the web, which takes care of what a feature shows. What a feature sends by itself
is its own duty:

- **Capture the account before the first await.** `api()` is whoever is signed in now; after an
  await that may be someone else. Take `currentAccount()` (`features/session/account.ts`) first,
  make every request of that piece of work with it, and ask `isActive(account)` or
  `ensureActive(account)` after each await. State in secure storage is kept per user or session
  ID, never "the current one".
- **A write belongs to the account that tapped**, by default: the query client binds every mutation to it
  ([`apps/mobile/README.md`](../../apps/mobile/README.md#writes)), and `asAccount`
  (`features/session/as-account.ts`) does for a write without one. Once another account has taken over it is not
  sent, and its answer or refusal is dropped instead of applied to the next account. The binding is tested once, in the query client; a feature
  adds a test of its own only for a write that goes around it (`asAccount`).
- **Leave in `lifecycle.ts`.** `beforeLeave(account)` runs while the leaving account's session
  still works: stop sending, wait for what is in flight, tell the server. A hook has three
  seconds (`LEAVE_TIMEOUT_MS`); after that the account leaves anyway and the hook goes on under
  the next account, so every request it makes goes through `account.api`, never `api()` after an
  await.
- **Owed work.** What must reach the server and could not is written down before it is tried,
  by session or user ID, and retried until it goes through: at the next start as that account, or
  for a parked account, which gets no access token, by handing its refresh token in with a call that takes
  something back (`giveUpForParked`, `features/session/parked.ts`). With nobody in use that is tried in
  `whileNobodyIn()` of `lifecycle.ts`: a set-aside account may be the only one on the phone. The model is
  `features/notifications/push.ts` and `features/map/sharing.ts`.
- **A session that left for good** is ended on the server by its refresh token (`settleDeparted`), and what it left
  there ends with it: a feature is not asked to work as it again. `beforeEnd()` lets go of what the device holds
  for it, and throwing keeps the session aside for the next start. What a feature keeps on the device for an account is
  dropped once `accountsOnDevice()` does not list the session.
- **Nothing stays in memory.** A store outside the signed-in tree (friends' positions, who is
  typing) is emptied in `forget()` of `lifecycle.ts`, which runs after every leave, before the
  next account's screens mount.
- **Kept on the device for an account** (its files, a secret talk's keys): under a name that carries the server and the
  session, and opened only while that account is in use. It stays while the account is set aside, and goes when the
  session leaves the device: `sweepAccounts` (`features/session/sweep.ts`) runs at each start (one the server does
  not answer waits until it said whose session it is), on a sign-out, when the
  server ended the session and when the account is taken off the list, and tells each feature which sessions are left
  (`keepOnly(sessionIds)` of `lifecycle.ts`).
- **Files go up from the disk**, by `features/media/upload.ts` and nothing else: the system's own transfer sends a file
  or a part of it. A file read into JavaScript and sent with `fetch` or XMLHttpRequest is in the Java heap more than once,
  which ends the app at some 60 MB. `uploadPicked` is for what nothing resumes (a profile picture), `uploadFile` for
  what goes on from its kept `UploadState` (a post, a chat message).
- **Everything belongs to the account that started it.** An upload, a post in progress, a
  playback or view report is only ever sent as that account, stops when another takes over, and
  is thrown away when the account leaves the device.

## Tokens

- One `api()` serves the screens, the tasks in the background and the widget, in one JavaScript world, so the session
  is refreshed by one place. A task that made an API of its own would be a second one, and could end the session.
- The access token lives in memory, refresh tokens in secure storage. Nothing but
  `features/session` reads the vault's tokens, and parked tokens go through one queue: a
  replaced refresh token sent again once the new tokens are in use revokes its session
  ([identity](../domains/identity.md)). There is no working as a parked account: its token is
  good for a switch and for giving something up (`giveUpForParked`).
- Once an account has left, its API never refreshes (`lib/api.ts`): only a call with the access
  token it still holds goes out, and any other is refused (`ACCOUNT_LEFT`). A sign-out waits behind
  a switch on its way and ends the account that was in use when it was asked.
- A signed-out session's token is kept until the server has ended the session, and with it its push
  registrations. That needs no access token: a sign-out long after the last request ends the
  session as well.

## Consent

Location and push are the account's decision on this device. Nothing is sent, and no push token
is registered, until the account says yes here. A stop, a sign-out or a switch tells the server
first, written down as owed before it is sent, and what did not reach it is retried at every start
(a location stop with its own time, void once the account shares again), so the next account never
gets the previous one's pushes. What a push shows on the lock screen is the account's preview
setting, applied by the server ([`domains/notify.md`](../domains/notify.md#notifications)).

## Screens and data

- **Limits come from the server.** The longest recording per purpose is shown before recording,
  and a refusal shows the server's reason in Japanese or English.
- **Timelines do not reload by themselves.** A realtime hint or the app coming back reads the
  newest page, and a pill says how many wait on top; what the realtime hint guarantees is
  [`domains/realtime.md#client-contract`](../domains/realtime.md#client-contract).
- **Lists pull to refresh through the shared control** (`lib/pull-refresh.tsx`), not a hand-made
  `RefreshControl`.
- **Gifts and purchases** carry one idempotency key per attempt, so a lost answer never pays
  twice.

## Web screens

What is not native opens in a web view, signed in as the account in use (`features/web`). It
plugs in through the same seams as a native feature, so pushes, inbox entries and deep links to
web-only paths open there too. A feature that becomes native leaves `features/web/features.ts` and
`features/web/links.ts`, and its calls leave [`client-calls.json`](../../tools/ci/client-calls.json), the list of
what only one of the two clients asks of the server (`tools/ci/client-calls.mjs --list` prints it from the code).

- Sign-in is the identity domain's hand-off: a one-time code (`CreateWebHandoff`, valid for 60
  seconds, bound to a verifier the first load sends in a header) loaded at
  `/api/auth/handoff?code=…`. The app's tokens never reach the web view, and the web session ends
  with the app's.
- The web view is incognito. Everything web views stored is removed before one opens, when the
  last one closes, and before every switch or sign-out (`modules/tokuly-web-data`); the app's own
  API calls send no cookies.
- Links to anywhere else open in the system browser.
- It is a screen of the app, not a browser tab. The web sees the web view's bridge
  (`apps/web/src/lib/embedded.ts`) and draws the page alone: no page header, no way back, no
  tab bar and no offer of the app. The header is the app's: its title is the page's name, which
  the page sends (`features/web/messages.ts`: text from a page, read as data), and its back
  goes back inside the page first. A page the app has a screen of its own for opens there.
- The loading state stays until the page says its session is settled, and offers to try again
  after twelve seconds. A page that does not load, or lands on the web's sign-in (the hand-off
  was refused, the web session ended), says so with the same offer.

## Builds

- FCM needs `GOOGLE_SERVICES_JSON` (the path of `google-services.json`); without it the build has
  no push and says so. Store builds for iOS set `EXPO_PUBLIC_APNS_ENV=production`.
- The open-source notices (Settings → licences) are written at build time by
  `scripts/licenses.js` to `src/generated/licenses.json` (not checked in); native modules add
  theirs under `modules/*/notices`.
- Invite links open the app on Android only for a build whose server names its signing key
  ([`operate/configuration.md`](../operate/configuration.md)); the web page's button opens
  `tokuly://invite/<code>` otherwise.

## Updates

The app asks the server it belongs to which versions are current: `GET /app-stores.json`, answered by
the web server (`apps/web/src/lib/app-links.ts`; how an operator sets it:
[`operate/configuration.md`](../operate/configuration.md#the-app)). Every field may be `null`. An app of any
version reads the file, also one the API refuses (it finds its update here), so a field keeps its name and meaning:

```json
{
  "android": "https://github.com/fa0311/better-tokuly/releases/tag/v0.3.0-rc.8",
  "ios": null,
  "latest": null,
  "prerelease": "0.3.0-rc.8",
  "androidPrerelease": "https://github.com/fa0311/better-tokuly/releases/tag/v0.3.0-rc.8",
  "minimum": null,
  "releases": {
    "stable": null,
    "prerelease": {
      "version": "0.3.0-rc.8",
      "url": "https://github.com/fa0311/better-tokuly/releases/tag/v0.3.0-rc.8",
      "publishedAt": "2026-12-11T16:49:46Z",
      "apk": {
        "url": "https://github.com/fa0311/better-tokuly/releases/download/v0.3.0-rc.8/tokuly-0.3.0-rc.8-android.apk",
        "sha256": "7b98d93dd8d6f1eb7e41abc835e2d6bcd1f685fb2661a64d32becd7738f0d2ed",
        "size": 275244036
      }
    }
  }
}
```

- `latest` is the newest release, or the version the operator set (which may be a pre-release);
  `prerelease` the newest pre-release; `minimum` the oldest version the operator still lets
  in. Which one an app is offered: `updateFor` in `@tokuly/core/server` (an app on a pre-release the newer of the two, an app on a release only a newer release); older than `minimum`, the app
  blocks until updated.
- `android` and `ios` are where the phone gets the app: the store page, else (Android) the release
  page of `latest`, or of `prerelease` while there is no release; `androidPrerelease` the same for
  `prerelease`.
- `releases` are the official releases on GitHub on offer, for an app installed from GitHub's APK
  to update itself: `stable` the newest release, `prerelease` the newest pre-release; with a version
  set by the operator, only that one, in its channel (`null` when it is not an official release).
  `url` is the release page, `publishedAt` an ISO 8601 time. `apk` is `tokuly-<version>-android.apk`
  of that release with its size in bytes and its SHA-256 from the release's `SHA256SUMS` (lower-case
  hex); `null` when the release has no APK or no checksum line for it. Its `url` is always under
  `https://github.com/fa0311/better-tokuly/releases/download/`; an app that downloads it checks
  that, and the size and checksum, before installing.

### An app and a server of different versions

When the server refuses the app's version of the API ([`proto.md`](proto.md#the-apis-version)), one screen covers the
app (`src/features/app-update/app-update.tsx`) and no call goes out behind it. Nobody is signed out, and messages not sent yet
are sent once the two talk again.

- The app is older: `blocked.tsx`, with the update (below, or the store page). The same screen shows for `minimum`.
- The server is older: `old-server.tsx` names it and asks again when the person says so.
- Both offer another server, since a person may have accounts on several.

### Updates of an app installed from GitHub

The APK on GitHub's releases is built with `EXPO_PUBLIC_SELF_UPDATE=github` (`release.yml`): only that
build declares `REQUEST_INSTALL_PACKAGES` (`app.config.ts`) and updates itself
(`src/features/app-update/self-update.ts`). A store build never does (store policy): it keeps the button to its
store page. The app also asks Android who installed it (`getInstallSourceInfo`): installed by a store, it
behaves as a store build. iOS is unchanged.

- Which release: `releaseFor` (`@tokuly/core/server`) over `releases`, by the channel rule of `updateFor`: an
  app on a pre-release is offered a newer pre-release or release, an app on a release only a newer release.
- アップデート on the update card, and on the screen that blocks a version older than `minimum`, downloads the
  APK in the app (`expo-file-system`'s download task) into the cache's `updates/` folder, with its progress;
  a dropped download is tried again from the start, three times, then the card says so with もう一度. Over
  mobile data, an APK above 20 MB is asked first.
- Before anything else is done with the file: its size, then its SHA-256 against `apk.sha256` (in Kotlin,
  streamed). A file that does not match is deleted and the card says so. Then whether it is this package
  signed by the key the app was installed with: Android refuses an update signed by another key, so the card
  says that plainly (uninstall, then install from the release page) instead of letting the installer fail.
- The checked APK goes to the system installer (`ACTION_VIEW` through the module's own `FileProvider`). The
  first time, "install unknown apps" is off for Tokuly: the card says what to turn on, opens the system page,
  and installs when the person comes back with it allowed.
- The file is deleted when the person comes back without the app having been replaced (cancelled, or the
  installer failed), and at the next start after an install.
- The native side is the local module `modules/tokuly-apk-install` (its README says why no library fits).
