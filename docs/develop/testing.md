# Testing

What is tested at which level, how to run it, and which CI workflow runs it when.

| Level | Tool | Where | Runs |
|---|---|---|---|
| Backend unit and integration | `cargo test` with the testkit | `backend/crates/<domain>/tests`, next to the code | locally, nightly |
| Shared logic | Vitest | `packages/*`, `apps/web/src` | locally, CI |
| Web components and logic | Vitest | `apps/web/src/**/*.test.ts(x)` | locally, CI |
| Phone components | jest-expo, React Native Testing Library | `apps/mobile/src/**/__tests__` | locally, CI |
| Web end to end | Playwright | `apps/web/e2e`, `apps/studio/e2e` | locally against a stack, nightly |
| Phone end to end | Maestro | `apps/mobile/maestro` | locally on an emulator, nightly on Android and iOS |
| The deployed stack | `tools/ci/smoke.sh` and friends | Compose stack from the built images | on `main` changes, nightly, in a release |

Logic is tested where it lives: pure logic in `packages/` (so web and mobile share
the tests), screens in the app that owns them. A test that needs the network,
a device module or the clock mocks exactly that edge and nothing else.

## Backend

```sh
tools/dev/infra.sh up && eval "$(tools/dev/infra.sh env)"   # the native services and their TOKULY_* variables
cd backend && cargo test -p tokuly-<domain>
```

The services run at the versions of the stack: `infra.sh` reads them from [`compose.yaml`](../../compose.yaml)
(go-pmtiles and ONNX Runtime from their Dockerfiles), so a version changes there and nowhere else. LiveKit's
builds are also checked against checksums in the script, which `infra.sh versions` asks for when they are missing.

When `infra.sh up` says that a service is older than the stack's:

```sh
tools/dev/infra.sh versions           # the stack's version of each service, and yours
tools/dev/infra.sh install            # fetches the newer ones; what runs goes on as it is
tools/dev/infra.sh restart meili      # each one it names, once nobody uses it
```

PostgreSQL runs without waiting for the disk here, as in `compose.dev.yaml` (`fsync=off` and what belongs to it):
each `CREATE` and `DROP DATABASE` of a test waits for a checkpoint of the whole server, which took minutes while
several runs wrote. What it costs: when the machine goes down, not only PostgreSQL, the data may be damaged. Then
delete `$TOKULY_DEV_HOME/data/postgres` and run `infra.sh up`. The settings are in
`tokuly.conf` there, which `infra.sh up` writes; a running server reads it again and has them at once. Only the number of
connections needs a start: `up` starts it again when nobody is connected, and otherwise says who is.

The data stays: each service carries over what an earlier version wrote (Meilisearch is started with
`--upgrade-db`), and there is no way back to the older one. If Meilisearch's upgrade fails, stop it, delete
`$TOKULY_DEV_HOME/data/meili`, start it, and have an administrator's `SearchAdminService.Reindex` fill the index from
the database again, kind by kind ([search](../domains/search.md)).

Integration tests need the infrastructure. They use `tokuly_testkit` (`crates/testkit`):
`TestApp::start` takes exactly the migrations the test needs (the domain's own and the ones it
depends on) and a closure that builds the domain and registers it on the router; an
RPC is called in-process through the real authentication middleware.

- `app.user(name)` creates a signed-in user; `app.call` and `app.stream` call unary and
  server-streaming RPCs; the error carries the `reason` to assert.
- `app.events(prefix)` and `app.events_by(prefix, actor)` read the events emitted on the
  bus. No relay runs in tests, so an event consumer is tested by calling its handler with a
  constructed `Event`.
- `app.listen_user(id)` and `app.listen_topic(topic)` capture what the realtime gateway
  would push; listen before the action, then read as the domain's event type
  (`next_event`, `events`) or as raw frames (`next`, `drain`).
- `app.flush_analytics()` makes tracked analytics events queryable.
- A crate's integration tests are one program, `tests/<crate>/main.rs`, and each file is a module of
  it (`mod places;`), without exceptions: every further program has all dependencies linked in once
  more, over 100 MB in each build directory. Run one file's tests with
  `cargo test -p tokuly-<crate> --test <crate> places::`.
- Each module has an environment of its own (database, streams, buckets, indexes), and the tests of
  one module share it: create fresh users per test. So a test that reaches everything there is (a
  migration over every account, a worker that takes every job, a table it locks or drops) is a file
  with that one test, and its header says so. So is one that hands every event to the domains
  (`app.events("")`) and says that nobody is told of something that was so before: a test beside it
  hands out the same events, and what it read a moment ago arrives late. Only Valkey is shared by all modules: a test that
  empties keys there names its own.
- No test passes or fails by how fast the machine is. What must happen in an order is ordered by what is waited
  for: `app.once_it_waits` and `app.once_blocked` return when a query waits for a lock, not after a sleep. A test
  of a limit per minute calls `core.cache.hold_minute()`: its counts stay in one minute, and Valkey is waited for.
- No test picks a port. It binds port 0 and keeps the listener; `nobody_listens()` is an address that refuses
  connections. A program that takes only a port number (MediaMTX, LiveKit) gets an `OwnHost`, a loopback
  address of its own, where every port is free.
- A test about the end of the process starts its own program again for one test by name
  (`testkit/tests/testkit/at_exit.rs`).
- A file directly in `tests/`, or one that `main.rs` does not list, fails `tools/ci/test-modules.sh`,
  which runs on every pull request. A branch that brings one, from before this rule: `git mv` it into
  `tests/<crate>/`, add its `mod` line, replace its `#[path = …] mod common;` and `use common::*` by
  `use crate::common::*`, and give an `include_str!` one more `../`.
- Tests go where a wrong result harms someone or cannot be seen by looking
  ([`process.md`](../agents/process.md#reviewing-and-merging)): authorization (someone else's data, anonymous),
  money, two requests at once, deletion; not every validation error of every RPC. Pure logic gets unit tests
  beside it.

Everything a module's tests create on the shared infrastructure (a PostgreSQL and a ClickHouse
database, NATS subjects and streams, buckets, search indexes, the Valkey database) is named
after its run, `<started unix time>_<random id>`, and removed when the program exits, passed or
panicked. What a killed run left is removed by the next run that starts on the machine: each run holds a
lock on a file that lists its names, and the system lets go of it when the process ends. Leftovers without
such a file (another machine's) go once they are six hours old. A run that says it could not remove its database
in time leaves nothing to do by hand: PostgreSQL finishes a `DROP DATABASE` nobody waits for any more. Only names of that shape are ever touched,
never a dev API's. Use the run's buckets through
`app.core.storage` and give `search_index_prefix()` to the search config so the indexes are
cleaned up with the rest.

Any number of test runs may go at once on one machine: together they leave a quarter of PostgreSQL's
`max_connections`, and fifty at least, to the servers beside them, or what those have already when that is more. A test takes one of the machine's seats in
`TestApp::start`, before it connects. A seat is worth 16 connections, the most a test may hold (three cores),
so there are 23 at the 500 of `tools/dev/infra.sh`. It is free again when the test has ended and its
connections are closed, or when its process is gone, however it ended (`crates/testkit/src/machine.rs`).

- A run needs no smaller pool, fewer threads or a turn agreed on with others. A test that waits longer than
  twenty seconds for a seat says who has them, and one that held more than 16 connections is named.
- When PostgreSQL refuses a connection all the same, the test's error says which databases have the others: a
  server somebody left running, or runs of a branch from before the seats.

The pre-PR self-check for a backend change is [`backend/checklist.md`](backend/checklist.md).

## Web

```sh
pnpm --filter @tokuly/web test        # Vitest
pnpm --filter "./packages/*" run --if-present test
pnpm --filter @tokuly/web e2e         # Playwright against a running stack
pnpm --filter @tokuly/web e2e stamps --project=phone
pnpm --filter @tokuly/web e2e:stand-in    # the tests that need a server of your own
```

Playwright runs against the web app at `TOKULY_WEB_URL` (default `http://localhost:3000`) with
the API behind `/api`, once on a phone viewport and once on a desktop one, in the time
zone `Asia/Tokyo` (`TOKULY_E2E_TIMEZONE` moves the device to another day than the account's: nothing
may depend on it). Tests make their own accounts and never rely on existing data, so any
stack with open sign-up works. A test of what the API makes of its own addresses (the cards of links and shares,
oEmbed) needs `TOKULY_WEB_URL` to be the API's `TOKULY_PUBLIC_URL`, and skips saying so where it is another
(`needsOwnOrigin` in `apps/web/e2e/support.ts`). The tests' videos are made with `ffmpeg`, which has to be installed (in CI it is the image's own, taken out of the stack under test). Without CI, each run writes into its own `test-results/run-…`
directory, so runs side by side do not erase each other's traces.
On the shared machine a test whose browser or server the memory guard stopped ends in a second error with the guard's
own lines (`e2e/machine-stops.ts`): "Page crashed" alone is then no fault of the page. A Maestro flow that fails prints
the same, and whether its emulator was stopped for being idle (`tools/agent/machine/emulator-lock`).

**A test that answers in the server's place takes the fixture `server`** (`e2e/server.ts`): what holds an answer back or
refuses (`holdAnswers`, `refuseLater`, `answerChecks`) and what loses code on its way (`failToLoad…`) takes a `Server` and
not a `Page`. Its page has no service worker,
under which Playwright's WebKit does not see what a page asks for. A page of another person becomes one with `standIn`.
Its `route.fetch()` asks for an encoding Playwright can read, whatever the browser asked for (Firefox: zstd).

**That nothing moved is compared within half a pixel** (`expectSamePlaces`), never to the last digit and never after
rounding: each engine keeps the height of a line of text in fractions of its own.

**A test that cannot show what it is for fails, with a line that says why**; it does not skip itself. A setting it
needs is on in the server `e2e.yml` and `dev.sh` start. Where that cannot be, since production refuses the setting (a
feed, a mini app's page, a webhook's receiver or a server of the fediverse on this machine) or the server goes by
another name, the test's title ends in `@stand-in` (`needsStandIn` in `apps/web/e2e/support.ts`): `pnpm e2e` leaves it out, and
`pnpm e2e:stand-in`, or its file run by name (`pnpm exec playwright test news`), runs it against `dev.sh api-here`,
which has all of these settings but the name. `e2e.yml` runs them all in the job `Playwright stand-in`
([below](#stand-ins-in-ci)). `scratch.sh env` then says where that server is. A skip is for a size of
the window the thing does not exist at, for a server whose address is another web's (`needsOwnOrigin`), and for what
Playwright's build of an engine has not on Linux: a test that uses a camera, a microphone, a recorder, a finger that
stays down, a passkey, a push, the service worker itself or what it asks for, or a page load without a connection says
so first (`needs`), or asks before the one step that takes it, where the rest holds without (`has`; the report says
what was left out), and a file with such tests starts its browser
with `test.use(withDevices())`, so that the others run in WebKit and Firefox too. Chromium has all of them: nothing is
skipped there. What a page copies is read with `copiesOf`: only Chrome gives a test the clipboard.
The tests that listen (`isHeard` in `live.spec.ts`) need a machine with a sound output in WebKit and Firefox, which play
no sound into nothing: PulseAudio's `module-null-sink` is one.

**WebKit on macOS** has what its Linux build lacks: a made-up camera and microphone (no permission of the system is asked
for), a recorder, calls and WebRTC. Only Chrome's own things (a finger that stays down, a page load without a connection,
a browser without UDP) and a push, which Playwright's WebKit refuses everywhere, are skipped there.
A stand-in for `getUserMedia` or `enumerateDevices` goes on `MediaDevices.prototype`: what is set on
`navigator.mediaDevices` itself WebKit forgets. The key from control to control is `tabKey(page)`, and a
button pressed with the mouse has no focus there (`focusOfPress`; `pressFocused` presses one that is to have it).
It needs a desktop session with the display on: while the display sleeps, each press lands outside the page and a test
waits at its first click for an element that `<html>` covers. `caffeinate -d` beside the run keeps it on.

**The engine is `TOKULY_E2E_BROWSER`**: `chromium` (Google Chrome, the default), `firefox` or `webkit`, Playwright's
builds (`pnpm --filter @tokuly/web exec playwright install firefox`). What an engine needs to meet the suite as Chrome
does, Firefox's made-up camera and its way to a media server on this machine among it, is in `playwright.config.ts`, so
no run has a configuration of its own. `tools/agent/browser-run.sh <engine>` runs the whole suite in CI's parts one after
the other, goes on where it was stopped, and ends with the sums and what failed.

The Studio's front end has the same setup (`pnpm --filter @tokuly/studio e2e`, against
`VITE_TOKULY_URL`; see [`apps/studio/README.md`](../../apps/studio/README.md)), and runs in `e2e.yml` as the job
`Playwright studio`, beside the web's; its Tauri shell
has Rust unit tests (`cargo test` in `apps/studio/src-tauri`).

## Mobile

```sh
pnpm --filter @tokuly/mobile typecheck
pnpm --filter @tokuly/mobile lint
pnpm --filter @tokuly/mobile test      # jest-expo + React Native Testing Library
pnpm --filter @tokuly/mobile export    # the JS bundles of both platforms
```

Component tests cover the screens that matter and mock only the edges: the network
(`expo/fetch`), device modules and the clock. A test's query cache comes from
`testQueryClient` (`src/testing/query.ts`), which never starts a garbage-collection timer, so jest
exits when the tests are done. Anything that touches an account follows the rules in
[`mobile.md`](mobile.md#accounts).

Maestro flows (`apps/mobile/maestro/flows`, one file per area) drive the real app against a
real stack. With an emulator and the Compose stack:

```sh
EXPO_PUBLIC_TOKULY_URL=http://10.0.2.2 pnpm --filter @tokuly/mobile android --variant release
tools/ci/flow-world.sh http://localhost                           # once: what no flow can make itself
pnpm --filter @tokuly/mobile e2e --env SERVER=http://localhost    # the scripts run on the host
```

- Every flow makes its own accounts and data through the API (`maestro/scripts`) and waits
  for the server's state, not for time.
- **A run deletes the accounts it made, on the shared development machine**, passed, failed or stopped: the browser
  tests' (`apps/web/e2e/made-accounts.ts`) and the flows' under `android.sh use` (`tools/dev/flow-accounts.mjs`). Each
  account is written down as it is made, in `$TOKULY_DEV_HOME/run/made-accounts`; the list of a run that was killed is
  taken over by the next one. Nothing has to be called for it: `rpc` and the pages of the browser tests see a sign-up, and
  so does the proxy the flows' scripts go through. Only what a flow does by hand in the app it says itself: a sign-up
  (`scripts/signed-up.js`, at the end of `subflows/sign-up.yaml`) and a new password (`scripts/new-password.js`). On CI
  the server goes with the run.
- A flow starts the app afresh through `subflows/launch.yaml`, and taps through
  `subflows/tap-in-view.yaml`: screens grow, and a tap does not scroll.
- After typing, a flow goes on through `subflows/done-typing.yaml` (one line) or `done-writing.yaml` (several), or puts the
  keyboard away with `keyboard-away.yaml`, never with a bare `hideKeyboard`: on Android that is a press of Back, which
  leaves the page when the keyboard is down already (`tools/ci/flow-keyboard.sh`).
- A sheet is closed through `subflows/close-sheet.yaml`, not by a tap at the top of the screen: a notice of the moment
  (the day's "Time to capture the moment!") stands there and takes the tap.
- CI's emulator has its animations off, so the app runs as for somebody who wants reduced motion: nothing plays by
  itself. A flow about something that moves is run both ways before it is merged; without animations, inside
  `android.sh use`: `adb shell settings put global animator_duration_scale 0` (and back to `1` after).
- A development build is too slow for a flow about a toast while it stays (`toasts.yaml`). The app leaves a toast with a
  button up as long as the device is asked to (Android's "Time to take action"), so such a flow is run with that raised; its header
  has the command.
- The CI build logs every tap the app takes (`EXPO_PUBLIC_TOUCH_LOG=1`, `src/lib/touch-log.ts`)
  and keeps the device's logcat, so a tap that seems lost shows how far it got.
- Against the development client (`DEV_CLIENT_URL`, [`linux.md`](../agents/environments/linux.md#emulator-vm-gpu))
  a flow meets the same app as against a release build, and handles nothing of the client's own:
  - its developer menu has no floating button (it sits on the screens' top-right action) and no introduction at the
    first start: `expo-dev-client`'s options in `app.config.ts`. A build from before them still shows the
    introduction, and `launch-dev-client.yaml` does not dismiss it: build a new one;
  - Metro serves the checkout as it was at Metro's start (the shared one, and that of `android.sh use --metro`), so an edit, a pull or a
    generated file does not reload the app in the middle of a flow. Start Metro again to run flows against a change;
    `dev.sh metro-here … --watch` inside `use` follows edits while you write a screen, and is not for flows;
  - a system dialog's button is tapped by its ID (`android:id/button1`), not by its text: "OK" is also a word of the
    app's own toasts and dialogs, and a text tap takes whichever is on the screen.
- A layout change also runs its flows on the smallest phone the app is laid out for,
  320x640 (`tools/agent/android.sh small <command…>`).
- On a shared machine `tools/agent/android.sh use <command…>` gives a run an emulator of its own, so two agents' flows
  run side by side ([`linux.md`](../agents/environments/linux.md#how-many-emulators)). `adb` and `maestro` inside it
  reach that emulator without being told which.
- Flows screenshot each main screen into the run's `--test-output-dir`
  (`apps/mobile/maestro/screenshots` with `pnpm e2e`, the `mobile-screenshots` artifact in CI).
- Nothing is screened where flows run, so nothing waits to be checked. `flows/checked.yaml` sees "being
  checked", and `flows/unsent.yaml` a server that is out of reach, with `maestro/checked.mjs` between the app and the
  server (its header says how).
- **A flow that cannot test what it is for fails, with a line that says why**; it does not skip itself and pass.
  A setting of the server a flow needs is on in every server flows run against: `e2e.yml`'s `.env`,
  `tools/ci/native-stack.sh` and `dev.sh`'s `api` and `api-here`. A flow that needs a server of its own on the host
  (`checked`, `map-echo`, `miniapps`, `news` and the like) has the tag `stand-in`: a run of them all leaves it out
  (`maestro/config.yaml`, `maestro-shards.py`), and it is run by name with what its header says; `e2e.yml` runs them
  in the job `Maestro stand-in` ([below](#stand-ins-in-ci)).
- What a flow needs and its script cannot make (a script sends text, no file) is on every server flows run against:
  `tools/ci/flow-world.sh <origin>` makes it, a video everybody may see, on a new Compose stack, in `e2e.yml` and in
  `ios-e2e.yml`. No flow has another way through where it is missing: the flow's script asks for it first and fails
  with that line.
- What a flow cannot do is covered by component tests: the emulator has no camera (pictures are
  put in its library; the camera screen has a component test), and a script cannot upload a video of the
  flow's own (playback is a component test of the watch screen).

## Stand-ins in CI

A test that needs a server of its own beside the stack (`@stand-in` in the browser tests, the tag `stand-in` on a flow)
runs in `e2e.yml` as often as the others, in a job of its own: `Playwright stand-in` and `Maestro stand-in`. The images
there are the ones the other jobs have, with a release's settings: nothing is switched off that keeps a server
from fetching from a private address, and the stand-ins are where such a server may fetch from.
[`tools/ci/outside`](../../tools/ci/outside/compose.yaml) gives every port of the runner a name on the internet's side,
`https://p<port>.outside.tokuly-e2e.example.com`, with the three things an operator with a private CA has too: a
resolver that knows the names, a certificate the server trusts, and an address that is not private (one of a range
given to nobody). The tests' own servers go on listening on loopback; `TOKULY_E2E_OUTSIDE` tells the browser tests the
names (`apps/web/e2e/outside.ts`), `OUTSIDE` the flows' scripts (`tools/ci/stand-in-flows.sh`, which starts what the flows
need).

A new `@stand-in` test needs nothing more than `outsideOrigin` around the address it gives the server; a new flow, its
line in `stand-in-flows.sh`.

One is run by hand, by the Mac agent before a release that changes what it tests: `miniapp-geolocation`, which needs the
iOS simulator's location and an app built to say which of its two guards is at work (its header says how).

## Under a Japanese name

Tokuly runs under a name in any alphabet, `とくりー.ゆき.com` for one: people read and type that, and what travels,
is compared and is stored is `xn--y8j6b9ett.xn--w8j2f.com` ([`backend/checklist.md`](backend/checklist.md), item 14).
A development stack opens under such a name with nothing changed on the machine: every name that ends in `.localhost`
is the machine itself to a browser, Node and curl (RFC 6761), and a secure context to a browser.

```sh
export TOKULY_DEV_HOST=とくりー.ゆき.localhost        # `dev.sh` makes it the servers' public name
TOKULY_BIN=<your build>/debug/tokuly tools/agent/machine/dev.sh api-here <name> <api port> <web port>
tools/agent/machine/dev.sh web-build-here <name> <web port> <api port>
cd apps/web
eval "$(../../tools/agent/scratch.sh env)"                # where the mail is caught
TOKULY_WEB_URL=http://xn--y8j6b9ett.xn--w8j2f.localhost:<web port> pnpm exec playwright test japanese-name
```

`e2e/japanese-name.spec.ts` is `@stand-in` ([above](#web)) and fails on any other name; the other specs take the same address.
CI runs it in the whole run's job "stand-in", whose stack has this name.

Node asks the system's resolver, and in a container that may not know the name (`getent hosts a.localhost` says nothing;
the tests end with `ENOTFOUND`): put `NODE_OPTIONS="--require=$PWD/../../tools/dev/localhost-lookup.cjs"` before the last line.

Android's resolver does not know the name. `tools/dev/localhost-names.mjs` answers for it while a command runs, and
puts the emulator's settings back:

```sh
WEB=http://xn--y8j6b9ett.xn--w8j2f.localhost:<web port>
export TOKULY_DEV_APP_SERVER=$WEB
PORTS=<metro port> tools/agent/android.sh use --metro <metro port> tools/dev/localhost-names.mjs \
  maestro test apps/mobile/maestro/flows/japanese-names.yaml --env SERVER=http://127.0.0.1:<web port> \
  --env LINK_SERVER=http://とくりー.ゆき.localhost:<web port> \
  --env 'DEV_CLIENT_URL=exp+tokuly://?__expo_url=http%3A%2F%2Flocalhost%3A<metro port>'
```

The flow also runs on CI, against `localhost`, where the links to other sites are what it checks.

## Against a real Mastodon and Misskey

The federation tests answer as we think other servers do (`backend/crates/federation/tests/federation/common.rs`,
`apps/web/e2e/fediverse.ts`). What the real ones do is seen beside them:

```bash
TOKULY_BIN=<your build>/debug/tokuly tools/dev/fediverse.sh up
tools/dev/fediverse.sh walk                      # both servers, every step
tools/dev/fediverse.sh walk misskey follow keys  # one server, some steps
tools/dev/fediverse.sh compose logs -f gate      # every request between the servers
tools/dev/fediverse.sh down --images
```

- `up` starts Tokuly (`ゆき.test`, so every name in it is a Punycode one), Mastodon and Misskey in fixed versions, each
  with its own database, over HTTPS. The names, the addresses and the CA exist inside the containers only: nothing is
  added to this machine's trust store, and Tokuly's egress guard stays on (`tools/dev/fediverse/compose.yaml` says how).
- `walk` makes accounts on both sides and goes through what they do to each other: find, follow, posts, polls, files,
  audiences, answers, edits, profiles, blocks, moves, suspensions, locks, keys, what a server that has nothing of an
  account but its key is told (`known`), reports, a server that was away, Mastodon's authorized fetch, farewells, a whole server that staff suspend and let
  back (`suspended`, the last one: it ends every follow between the two). Each line says who did what and what the other side has of it. The lines are also in `.dev/fediverse/walk.jsonl`, and the
  exit code is the number that failed.
- It is no part of CI. Run it when what is sent or taken changes, and when the versions in the Compose file do.
- What it takes: Docker with 8 GB of memory (about 5 GB in use), 12 GB of disk, about three minutes for the first `up` and
  45 seconds for the next, about an hour for a walk with one server. Most of it is waiting: `keys`, `known` and `suspended` twelve
  minutes each (a note after a replaced key waits ten, [Federation](../domains/federation.md)), `polls` about fifteen (a
  poll runs for five at least, its counts go out every three), `moves` 13 with Misskey and 21 with Mastodon (a move
  after a replaced key waits those ten as well, and Mastodon serves an account as it last was for three). The binary has to run on Ubuntu 26.04. Where there is no
  Docker, it runs in a VM ([linux.md](../agents/environments/linux.md#emulator-vm-gpu)).
- What a server did that the tests did not know becomes a test of ours, with the stand-in answering the same way.

## Screenshot gallery

Every screen with data in it, as one page to scroll through: the way to review the product, or the areas a
batch of changes touched, without walking to each screen by hand.

```sh
TOKULY_WEB_URL=http://localhost:<port> pnpm --filter @tokuly/web screens   # every screen, phone and desktop
pnpm --filter @tokuly/web screens --only notes,chat         # areas, or globs over route files and addresses (one that picks nothing stops the run)
pnpm --filter @tokuly/web screens --run <name> --only places   # a part again, into the same gallery and world
pnpm --filter @tokuly/web screens --dark                    # the dark theme
pnpm --filter @tokuly/web screens --english                 # in English; with `--dark` both at once
pnpm --filter @tokuly/web screens --check                   # only the catalogue against the route files
pnpm --filter @tokuly/web screens --help                    # everything it takes; the app's has one too
pnpm --filter @tokuly/web screens --still --project=phone --only wallet   # does anything move while they load?
pnpm --filter @tokuly/web screens --words --project=phone --only wallet   # does its address name all its words?
```

The app's screens go into the same gallery, each beside the web route it is made from, photographed on an
Android device in the same world:

```sh
pnpm --filter @tokuly/mobile screens --run <name>              # every screen, in the world of that run
pnpm --filter @tokuly/mobile screens --run <name> --only chat  # areas, or globs over the files of app/ and addresses
pnpm --filter @tokuly/mobile screens --run <name> --english --dark   # in English, in the dark theme, or in one of them
pnpm --filter @tokuly/mobile screens --check                   # only the catalogue against the files of app/
```

- **The catalogue** (`apps/web/screens/catalogue.ts`) names every route file of `apps/web/src/routes`: a screen
  (its area, who looks at it: signed out, the main person, the main person on a thing of their own, the admin;
  where each path parameter comes from in the world; several shots for a route with tabs or sections) or why it
  is not one (JSON and text routes, redirects, callbacks). Addresses come from the router's own generator and
  layouts from its route tree, so nothing is listed twice. The web's unit tests (`screens/screens.test.ts`) fail
  on a route file without an entry and an entry without a file; a new route gets its entry in the same pull
  request.
- **The world** (`apps/web/screens/world.ts`) is made fresh for each run through the public API with the browser
  tests' helpers: a main person with a filled profile, five friends, and content in every area, the deployment's
  admin, and the codes and tokens of the signed-out pages, the mail's links among them. It needs of the stack
  what the browser tests need: Mailpit for the mail and the database for moments and link cards (`TOKULY_MAILPIT_URL` and
  `TOKULY_E2E_DATABASE_URL` when they are not where the tests look). For a server of your own (`dev.sh api-here`)
  nothing is seeded while `TOKULY_E2E_DATABASE_URL` is unset or names another database than its own, since those rows
  would go there; the message has the line to set. The accounts elsewhere need an API on this machine that federates,
  which a server of your own does; for another one `TOKULY_E2E_API_URL` names it. A step that fails is written into
  `world.json` as a gap, and the screens that needed it are marked; the run goes on. `--world` seeds and takes no picture:
  it opens no browser and waits for no browser slot.
- **The shots** ride the browser tests' setup (`apps/web/screens.config.ts`: the machine's gate and workers,
  Chrome's flags, locale, time zone, geolocation, the phone and desktop projects), against a production build
  as the tests are. Each waits until the screen has settled (session restored, network quiet, no skeleton or
  spinner in view, fonts and the pictures in view loaded; a map is `aria-busy` until it has drawn the place it opens
  at, the live map until it has named it, and again while it moves) and records where the screen
  ended up, console and page errors, failed requests and how long it took. A screen that ended elsewhere, broke
  or never settled is photographed and marked, never skipped. The summary counts the pictures that exist; the
  command fails when one it set out to take is missing (the app's half too, and it names them).
- **No page is wider than a phone.** On the phone project each screen is then made 360 and 320 px wide, and its test fails
  when something is cut at the side of the window or of a box in it, or the page scrolls sideways
  (`apps/web/screens/wide.ts`). What it found is among the screen's problems, the first thing cut in each box, and a
  picture at that width is in the run's `narrow/`. A rail that scrolls, text that ends in "…", decoration (`aria-hidden`) and what lies
  on a map are not cut.
- **The app's half** (`apps/mobile/screens`) has a catalogue of its own: every file under `apps/mobile/app` is a
  screen, with the web route it pairs with, or says why it is not one. `--check` is part of the app's `test`
  script, so a new screen file gets its entry in the same pull request. The command needs `adb` with one device (or `ANDROID_SERIAL`),
  the app installed on it and able to reach the world's server, and Maestro; a development build also needs
  `DEV_CLIENT_URL`, as the flows do. It clears the app's data, signs in as the main person, opens each screen by
  its `tokuly://` link and waits until it has settled: nothing on it changes but the field with the cursor (the
  system's status bar is not looked at), and
  no skeleton or spinner is in view. A screen that never settles, ends elsewhere, throws or logs an error is
  photographed and marked. A run without a world gets one through the web's command (`TOKULY_WEB_URL` names the
  server). A screen that forbids screenshots (the two-step sign-in's secret) is listed without a picture, and none is
  missing. What is on a screen is read only once it rests, so one that moves for ever cannot be photographed as settled: the
  map rests by itself ([geo.md](../domains/geo.md)), and when the app does not come to rest on it nothing is taken.
- **`--words` asks whether each address names the words of its page** (`apps/web/screens/words.spec.ts`,
  `AREAS` in `apps/web/src/lib/page-words.ts`): each screen is opened as on a connection that saves data, where only
  what is asked for loads, and fails with the name of every area its address lacks. Run it for the areas a change gave
  a part of another area; it sees what the world holds, at one width, and not the areas the signed-in layout itself asks for.
- **`--still` measures instead of photographing** (`apps/web/screens/still.spec.ts`): each screen of the
  catalogue is opened with every API answer held back by 0.3 to 1.5 s, always the same for one method, and the
  browser's `layout-shift` entries are summed; `--answers fast`, `reversed` (the slowest first) or `failed` (half of
  the reads fail) asks the same of another order, and `none` (all but the session's fail) shows in `still-none/` what
  each screen says of what it could not read, and measures whether anything moved when loading turned into that. A screen fails at 0.002 and more, between what nobody sees and a
  jump. On a phone and on a desktop: everything on the screen 1 or 2 px lower scores 0 (Chrome does not count it) and
  one row 8 px lower 0.0007 and 0.0005; one row a line (24 px) lower scores 0.0027 and 0.0019, the lower half of the
  screen a line lower 0.014 and 0.009, a card coming in above everything (48 px) 0.057 and 0.038. Its number, what
  moved from where to where, and a picture while it loads and one loaded are in the run's `still/`. The whole
  catalogue takes about half an hour for one project on the development box, one area one to five minutes, so it is
  run for the areas a change touched (`--run <name> --only`, in the worlds of that run) and belongs to no test run.
  Each worker opens its screens in a world of its own (`world.json`, `world-1.json`, …; four take a minute and a half
  to make instead of a minute and a quarter), so that no page is moved by what another worker does.
  The app has no such number: its component tests compare what is there before and after a state changes, the gallery
  the pixels.
- What both halves share (the gallery page, the run's files, the world's shape, the arguments) is `tools/screens`.
- **The gallery** is `$TOKULY_DEV_HOME/screens/<checkout>/<run>/index.html` (the checkout's name is
  `tools/agent/scratch.sh name`, the run's is the start time unless `--run` names it), outside the repository
  with the images beside it: grouped by area, each screen's shots side by side, filters for the area, the client and "has a problem", click to enlarge, left and right to move
  on. Only test data is in it; nothing of it is committed.

## CI

All workflows run on GitHub-hosted runners (`ubuntu-latest`, `macos-26` for iOS) from the public
repository; jobs stay isolated per runner.

| Workflow | Triggers | Checks |
|---|---|---|
| `quick.yml` | every pull request | `tools/ci/doc-links.py`, the format and lint of the web, the packages and the app, `tools/ci/client-calls.mjs`, `tools/ci/client-copies.mjs`, `tools/ci/failed-reads.mjs`, `tools/ci/sent-questions.mjs` and `tools/ci/translation-keys.mjs` (each with its test), the tests of the shared strings (`packages/i18n`: one nobody reads fails), the backend's format and lock file, `tools/ci/unified-features.sh`, the lists of API packages (`crates/proto/tests/proto/features.rs`, compiled alone), `buf lint`, `tools/ci/proto-reasons.py`, `tools/ci/api-version.py` (and its test), `tools/ci/domain-boundaries.py` (and its test), `tools/ci/test-modules.sh`, `tools/ci/migration-numbers.sh`, `tools/ci/backend-image-files.py`, `tools/ci/compose-files.py` (and its test), `tools/ci/npx-versions.sh`, `tools/ci/flow-keyboard.sh`: seconds, the checks that catch a broken tree |
| `quick-web.yml` | pull requests that touch what the web is built from | the type check of the web and the client packages, the packages' unit tests, the web's build, startup size and unit tests: about two minutes |
| `quick-mobile.yml` | pull requests that touch what the app is built from | the app's type check and component tests: under five minutes |
| `ci.yml` | nightly, push to `rc/**`, manual (the SDK jobs only when asked) | everything: `buf lint`/`build`, `cargo fmt`/`clippy`/`check`, backend tests (binaries built once, split across runners; our libraries come from sccache where their inputs did not change, written by `main`, read by other branches), `tools/ci/domain-boundaries.py` (and its test), `tools/ci/doc-links.py`, `tools/ci/env-example.sh`, `tools/ci/compose-files.py` (and its test), the migration upgrade check, web, packages, mobile and Studio lint, typecheck, tests and build, workflow lint (zizmor) |
| `audit.yml` | weekly, push to `rc/**`, manual | `cargo-deny`, third-party notices, `pnpm audit` |
| `stack.yml` | nightly, push to `rc/**`, manual | calls `images.yml` to publish the `edge` images (from `main`) and `sha-<commit>`; run by hand with `rehearse-release`, it does what a release does and publishes under `rehearsal` |
| `images.yml` | reusable: called by `stack.yml` and `release.yml` | builds the images for amd64 and arm64, brings the Compose stack up as a self-hoster would, `tools/ci/smoke.sh` and the backup round trip; publishes under the caller's tags. A commit that leaves the backend's files alone takes the backend image `main` published for them (`tools/ci/registry-image.sh`) instead of compiling it again, except at night; when it is built, only the layers that change rarely (third-party crates, the generated API) go to the build cache. For a release it takes the images that already passed on `main` for the same sources (`tools/ci/image-source.sh`) instead of building and checking them again, runs the previous-release and demo-data checks on them, and publishes those very images under the version; it builds only when none are found |
| `e2e.yml` | nightly, push to `rc/**`, manual | Playwright shards, the Studio's browser tests, Maestro shards on Android emulators, and the tests with stand-ins of both, each against its own Compose stack from images built once per commit |
| `ios-e2e.yml` | nightly, push to `rc/**`, manual | the same Maestro flows on an iPhone simulator against a native stack (`tools/ci/native-stack.sh`) |
| `ios.yml` | nightly, push to `rc/**`, manual | builds the app for the iOS simulator: Xcode project, config plugins, pods and Swift modules; no flows |
| `release.yml` | version tags, manual dry run | images, previous-release and upgrade checks, the Android APK and Studio bundles, the GitHub Release |
| `backend-image.yml` | nightly, manual | publishes the backend image the end to end runs and the shared dev API reuse |
| `ci-cleanup.yml` | nightly, when a pull request closes, manual | cancels the runs of closed pull requests, removes old CI images and the Actions caches of closed pull requests |

- No workflow but `quick.yml`, `quick-web.yml` and `quick-mobile.yml` runs on a pull request or a push to `main`: in a repository this size a full run
  per push is waste, and with merges every few minutes `main` never finished one. The author's own narrow
  checks are the gate before merging ([`agents/process.md`](../agents/process.md#reviewing-and-merging)); `main`
  is verified nightly (in Japan: `ci.yml` 02:00, End to end 02:30, iOS end to end 03:00, Stack 04:00) and before
  a release, and a failure is fixed forward.
- Any workflow runs by hand on any branch of the repository: `gh workflow run <file> --ref <branch>`. A change
  to a workflow or to a script of `tools/ci/` is tried that way before it is merged, and the pull request says
  what ran.
- A release needs a complete green run of every workflow on the candidate, the SDK workflows aside: pushing the
  candidate branch `rc/<version>` starts them ([`agents/release.md`](../agents/release.md)).
- The SDK workflows (`sdk-*.yml`, and `ci.yml`'s SDK jobs with `-f sdk=true`) run by hand only: the SDKs follow
  the API only when the owner asks ([`sdk/README.md`](../../sdk/README.md)), so on any other run they are red.
- `tools/ci/` holds what the workflows run, each documented in its header: `smoke.sh`, `flow-world.sh` (both call the API through `api.sh`),
  `stack-up.sh`, `backup-roundtrip.sh`, `migrations-upgrade.sh`, `previous-release.sh`,
  `demo-data.sh`, `native-stack.sh`, `backend-packages.sh`, `test-archive.sh` (with `test-seconds.tsv`, tested by `test-archive-test.sh`),
  `registry-image.sh`, `use-images.sh`, `third-party-notices.sh`, `maestro-shards.py`, `domain-boundaries.py` (tested by `domain-boundaries-test.py`), `test-modules.sh`, `migration-numbers.sh`, `backend-image-files.py`, `unified-features.sh`, `proto-reasons.py`, `api-version.py` (tested by `api-version-test.py`), `doc-links.py`, `npx-versions.sh`, `flow-keyboard.sh`,
  `env-example.sh`.
- Maestro shards are balanced by each flow's time on CI (`tools/ci/maestro-durations.txt`,
  refreshed with `tools/ci/maestro-shards.py durations <junit…>`). `e2e.yml` takes as many as it needs for none to
  have more than `MAESTRO_MINUTES` of flows by that table, so a new flow adds a shard before a job reaches its limit.
- Backend CI uses `compose.dev.yaml` for its backing services.

### Runs nobody needs

One run per workflow and branch at a time (`concurrency` in each workflow). On `main` and on a tag nothing
cancels a run: the nightly run is what `main` is judged by, and each tag is a group of its own. On any other
branch a newer run replaces the older one. When a pull request is merged or closed, `ci-cleanup.yml` cancels
its runs and those started by hand on its branch, except the quick checks of a merged one, which nobody
waited for; the cleanup never touches a run on `main` or a tag.
