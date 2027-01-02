# Linux: the development box

The lead and its delegates work in a Linux container with `/dev/kvm` and an NVIDIA GPU passed in and no Docker
daemon; it is sized like the reference server ([`docs/operate/hardware.md`](../../operate/hardware.md)). State
outside the repository lives under `$TOKULY_DEV_HOME` (default `~/tokuly-dev`) on a persistent volume; anything
installed with `apt` is lost when the container is recreated. The scripts are in `tools/agent/machine/`, each
with its usage in its header.

A second machine (WSL2 with systemd, `/dev/kvm` and an NVIDIA card for models and video encoding, not for the emulator
and browsers) is set up with the same scripts
([below](#a-new-machine)); what differs there the scripts find out themselves.

## Its lane

Everything CI can check, design, auth, money, location and reviews; backend, web, Android and Docker run here.
iOS and images belong to the Mac ([`mac.md`](mac.md)); Linux lanes wire finished assets in, they do not draw them.

## Models and agents at once

- The owner sets the models and only the owner changes them: the choice follows the usage limits of the day.
  Agents that write the product's code run on Opus 5.6 at effort medium; Sonnet is for machine work and
  mechanical changes; the lead runs on the model the owner started it with. A running agent keeps its model:
  change it at a boundary, when its current item is merged.
- 3 to 5 agents at once, reviewers included, and never a sixth "because a slot looked free". An agent itself
  costs 0.3 GB; what it runs costs the rest: a web build with its server and four test browsers about 3 GB, a
  development server 1.5 to 2 GB, a Rust build several GB at its peak, the emulator 4 GB. So count the heavy
  ones: at most 3 agents that run browsers, the emulator or a Rust build at the same time, of which 1 holds an
  emulator and 1 builds Android with Gradle; the others edit, run type checks, lint and unit tests, or review.
  The lead counts as one of them while it builds or runs browsers for a change it writes itself
  ([`process.md`](../process.md#who-writes-what)).
- Hand an agent the issues of one area in sequence (it keeps its build, its server and its warm caches) rather
  than starting an agent per issue: five agents on five slices of the web each build the web.
- An agent that changes a screen watches that screen work, once, on the emulator or in a browser
  ([`delegate-brief.md`](../delegate-brief.md)): an emulator is held for the minute or two that takes,
  before merging through `android.sh use --metro <port>`, or right after merging through
  the shared Metro (`tools/agent/pull-main.sh` first). Walking the whole product is a separate job: one agent at
  a time, on main with the shared servers, filing what it finds (label `ui-walk`) for the agents that write.
- While memguard has killed builds in the last hour, or the container's `oom_kill` count
  (`/sys/fs/cgroup/memory.events`) rose, start no new heavy agent. Lower the count by not handing out the next
  item, never by cancelling work in flight.
- A second build machine, when one is set up (the SSH host `tokuly-build`), takes Rust builds and tests off
  this box: `tools/agent/machine/build-box.sh <name> cargo test -p <crate>` copies the worktree as it is and
  runs there, with the backing services of that machine. The command there ends with its connection: one cut off by a
  `timeout` leaves nothing running. An agent that builds only there is not one of the 3
  heavy ones here; that machine takes 3 such agents of its own. What needs this box stays here: the emulator,
  browsers, a server someone looks at, the GPU.

## Every agent on this box

Copy this section into each delegate's brief.

- Start every shell command that needs settings with `eval "$(tools/agent/scratch.sh env)"`: it sets the
  checkout's own build directory (`CARGO_TARGET_DIR`), its own folder for temporary files (`$TOKULY_SCRATCH`:
  logs, notes, scripts, pictures) and the addresses of the services, the mail and the database. The places
  come from the checkout, so no two agents have the same; `scratch.sh name` prints the name to give
  `dev.sh …-here` and `build-box.sh`. The tools refuse a build directory or a server name that another
  checkout has. When the work is done, `scratch.sh drop` removes the checkout's own servers with everything
  they made ([below](#a-server-of-your-own)), the folder and the build directory
  (the disk guard removes a crate's earlier builds as you edit); never `cargo clean` anything else.
  `rustc-gate` compiles the crates your branch changes with rustc's incremental state, all others from the
  shared cache: leave cargo's own incremental setting off. `cargo clippy --all-targets` covers what
  `cargo check` finds: running both compiles your crates once more for nothing. A big compilation waits for
  memory in `rustc-gate` by itself (`rustc-gate: … waits for memory`): no wait loops of your own.
- Told to build on the second machine: every `cargo` command goes through
  `tools/agent/machine/build-box.sh <name> <command>` and none runs here; `build-box.sh <name> --drop` when done.
  When the machine is not reachable (exit code 255), say so and build here.
- Type checks and unit tests wait their turn: `pnpm typecheck` (and any `pnpm` script that runs `tsc`, `jest` or `vitest`) goes through `tsc-gate`,
  pnpm's script shell on this box, which lets two of each run at once machine-wide and starts one when 5.5 GB are free
  (`tsc-gate: waits for …` names what it waits for). One `tsc` takes about 2.6 GB. `pnpm exec tsc` skips the
  gate: use the script.
- A tool the workspace pins runs as `pnpm exec <tool>` (`pnpm exec biome`), never through `npx`: without `node_modules`
  that takes whatever package has the name from the registry (`tools/ci/npx-versions.sh`).
- The shell agents type into is zsh, where `"$VAR:refs/…"` is a modifier of `$VAR` (`:r` cuts an extension),
  not `$VAR` followed by a colon: write `"${VAR}:refs/…"` (a `git push` refspec, a `--force-with-lease`). The
  scripts in `tools/` are bash and unaffected.
- Stop only your own processes, by the PID you started or your own port, never `pkill -f` by pattern: other
  agents run the same servers and builds.
- The emulators are shared: every APK install and Maestro run goes through `tools/agent/android.sh use <command…>`,
  which gives the command one of its own (`ANDROID_SERIAL` names it; write no serial into a script) and waits when
  all are in use ([below](#how-many-emulators)). Do everything that belongs together in one `use`: the next may get
  another emulator, without your build and your `adb reverse`. Never change the system locale.
- Browser tests from a worktree run against its production build, as CI's do:
  `dev.sh web-build-here <name> <port> [<api port>]` (stop: `dev.sh web-here-stop <name>`, which also ends a build
  under way, as a second start of the name does). The development
  server (`dev.sh web-here`) is for looking at changes; its first page load is often slower than tests wait.
  With the shared API its pictures and videos come from the shared web, and links name the shared web's
  address: specs on media fail while that server is down, and those on cards of links and shares skip
  ([`testing.md`](../../develop/testing.md#web)). For those, for many specs or the whole
  suite start a pair of your own first: `TOKULY_BIN=<binary> dev.sh api-here <name> <api port> <port>`, then the
  build with that `<api port>`; begin with `scratch.sh env` once it runs, which then names its database.
  `dev.sh api-here-stop <name> --drop` when you no longer need it.
- Specs and the screenshot gallery that read the mail or the database find them through `scratch.sh env`
  (`TOKULY_MAILPIT_URL`, `TOKULY_E2E_DATABASE_URL`); their defaults are the Compose stack's. The database is your own
  server's while one runs under the checkout's name, else the shared API's: to test the shared web meanwhile, set it to
  `tokuly_dev` after that line.
- A browser test run waits for one of two machine-wide slots (`apps/web/e2e/machine-gate.ts`, through the
  config: `waiting for one` names the holders) and runs with three workers, one less for every emulator that runs; `--workers` lowers that. Budget the
  wait in the `timeout` around it, and run only the specs your change touches. Production builds take turns too.
  Scripts that open a browser (`tools/dev/shot.mjs`, `icons.mjs`) take one of two slots of their own.
- Besides the shared servers a machine runs one extra Vite (`dev.sh web-here`): the next one waits for another worktree's to
  stop, and `keepalive.sh` stops one nobody has connected to for half an hour. And one extra Metro for each emulator it may run, which
  comes with one: `android.sh use --metro <port> <command…>` waits without either and has both. The Metro is there for the
  worktree's next `use` for ten minutes, unless somebody else's needs the place.
  `pnpm start` in `apps/mobile` refuses here: Metro runs once, on :58085, serving main.
- The map's WebGL renders on the NVIDIA card when a run gets the one GPU lease and the card has room for its browsers (170 MB
  each and 100 more: 610 MB for three workers; the production server, the development API and the emulator keep the rest); otherwise in software, as in CI. The run's first
  line says which (`gpu: …`). Do not add Chrome flags of your own: `TOKULY_E2E_CHROME_FLAGS` adds some for a try.
- The shared web and the shared Metro serve work trees of their own at one commit of main (`wt/shared-web`, and
  `wt/shared-metro` and `wt/shared-metro-2` by turns: [`served.sh`](../../../tools/agent/machine/served.sh)), not the main checkout. Metro keeps
  a bundle it has made, but what it has not made yet it reads from the files as they are then: an image, the first bundle after a
  start. A pull under it would give it two versions in one app.
- `tools/agent/pull-main.sh` brings the machine to main, from any worktree (`merge-pr.sh`, `dev-api-build.sh` and the
  watchdog call it):
  - **At once**, whoever is at work: the main checkout with its packages and generated API, the gates, the wrapper of adb and maestro.
  - **Metro**, when `apps/mobile`, `packages`, the lockfile or `proto` changed, whatever the emulators do: behind one door on
    :58085 ([`metro-door.mjs`](../../../tools/agent/machine/metro-door.mjs)) a new one starts beside the one that runs, makes the app's bundle, and
    takes over; the old one answers what it was asked and ends. An app can be started at any moment. One that runs keeps the bundle it
    has loaded, which is whole (`EXPO_NO_METRO_LAZY`), and its next start loads the new version, in the middle of a flow too. An image it
    has not shown yet comes from the new version.
  - **The web** takes new files over without a new start, which loads its open pages again: as soon as no test browser
    has one open. A new lockfile takes a new start, some seconds in which nothing answers; the app reaches the API through the web, so
    that waits for the flows as well.
  - **The API**, the web and Metro are one decision ([`served.sh`](../../../tools/agent/machine/served.sh)): the web and Metro serve main as
    far as the API in place works with ([the API's version](../../develop/proto.md)), never further. When main needs a newer one it is built in
    the background (`dev-api-build.sh`, once for a commit of main; `run/dev-api-refresh.log`), and they stay where they are until then. A built
    one that works with the web and Metro that run is put in place at once, which cuts every connection for a moment; one that refuses
    them waits until no test browser and no flow uses them, and all three move in one go.
- What has to wait is a line `not pulled: the shared …`, with the commit still served. Nobody has to remember it: `keepalive.sh` has it
  done within five seconds of the moment it can be (`logs/serve-later.log`). The same when the main checkout moved without them
  (by an older branch's script). When no such moment comes for ten minutes, each emulator that is free is kept for up to two minutes until all are.
- Packages and the generated API leave a note of what they were made from, which every pull compares with the tree, so one that
  failed or was skipped is made up for (and the script exits 1, naming them, if that left a tracked file changed). A client that is
  not of `proto/VERSION` is a line `pull-main: FAIL …`. `merge-pr.sh` and the watchdog pass such lines on.
- Do not `git pull` or switch branches in the main checkout or in those trees by hand. A long walk can run against a Metro of its own on a worktree instead
  (`android.sh use --metro <port> <command…>`, with `DEV_CLIENT_URL` pointing at that port).
  That one too serves the worktree as it was: the next `use --metro` takes what was edited since, and so does `dev.sh metro-here <name>
  <port>` inside the command; with `--watch` it follows every edit while you write a screen (never under a flow: every edit reloads the app).
- An emulator stops after twenty minutes without anyone holding its lock; `android.sh use` starts it again. It listens on this
  machine alone; UDP ports it has open on every address for a moment are the guest's own questions on their way out.

## A server of your own

`dev.sh api-here <name> …` keeps everything it writes under its name (`tools/agent/machine/own-server.sh`): a PostgreSQL
and a ClickHouse database, the event streams in NATS, the search indexes, two buckets, one of Valkey's databases 2 to 14
(`run/<name>.server` says which), the recordings of its MediaMTX, its settings file and logs.

- `dev.sh api-here-stop <name>` stops it and keeps all that; the next start goes on with it, and applies the migrations
  that are new. `dev.sh api-here <name> <api port> <web port> fresh` makes the PostgreSQL database anew: for an empty one,
  or when the kept one has the migrations of another branch.
- `dev.sh api-here-stop <name> --drop` stops every server of the name (`web-here` and `metro-here` too) and removes all
  of it, and prints what went. It empties the Valkey databases that belong to nobody as well. It removes nothing when
  another checkout's server runs under the name, when anybody still uses its places, or for the names of the shared
  server and of tests. PostgreSQL finishes a checkpoint before it drops a database: a minute or two while tests run.
- A binary whose API is older than the checkout's (`proto/VERSION`) is not left running: `api-here` asks the server it
  started, says both versions and stops it. `cargo build --bin tokuly` in `backend/` builds this checkout's.
- LiveKit is the shared one and its webhooks go to the shared API. A server of your own compares its rooms with LiveKit
  every 20 seconds instead: a connection without a seat is cut, and someone who dropped out is taken off the list, up to
  that much later than on a real server. What the buttons do (enter, leave, remove, end) does not wait for it.
- `dev.sh api-here-list` shows every name that has something here, whether it runs and whose it is: how to find what
  earlier servers left.
- `web-here` and `web-build-here` do not start while the generated API client is of another version than
  `proto/VERSION`, and name the command that generates it. Nor for an API that is not there yet: its media bucket is
  known once `api-here` has started it.

## After the container is recreated

```sh
tools/agent/machine/provision.sh               # system packages and the pinned Rust
tools/agent/machine/keepalive.sh --start       # the shared services and the guards
tools/agent/machine/env-check.sh               # every line must be ok, after a minute
```

`keepalive.sh --start` is run once, from the main checkout (with systemd it is the user service `tokuly-keepalive`,
which also starts with the machine), and brings up everything the others use: the native
services (`TOKULY_DEV_MEDIAMTX=1 TOKULY_DEV_TILES=1 tools/dev/infra.sh up`; the map's tiles on :58090, two small archives of greater Tokyo
and a low-zoom world made once under `data/tiles/` from the newest Protomaps build, reached through the web's `/tiles`), memguard and diskguard, the shared dev API :58081 and the
shared web :53000 or `P_WEB`, and Metro :58085. [process-compose](https://github.com/F1bonacc1/process-compose) looks after
all of them, as [`process-compose.yaml`](../../../tools/agent/machine/process-compose.yaml) says: one that ends starts again
after ten seconds, however often, and one that has not answered for two minutes is ended and started again. The
scripts fetch it in one pinned version (`servers.sh`). `keepalive.sh` starts process-compose again within five seconds when it is gone.

- `dev.sh api`, `dev.sh web` and `dev.sh metro` start one again and return when it answers; `dev.sh stop` ends process-compose and
  all it looks after but the backing services, and a running keepalive then starts them anew.
- `logs/process-compose.log` says what started and ended and with which code; each server's own log is beside it (`tokuly.log` is
  the API's). `logs/keepalive.log` says when a process vanished, with the load, the memory left and whether the kernel's OOM killer
  ran (which large processes vanished with it).
- A change to `keepalive.sh`, a guard or `machine.sh` counts once it is pulled: each looks at its own files and starts
  again in its place, and says so in its log. The gates' copies outside the checkout are renewed by `pull-main.sh`. A
  change to `process-compose.yaml` takes `dev.sh stop` and `keepalive.sh --start`.

What runs for everyone is started through `tools/dev/detached`: out of the starting agent's session and, with
systemd, out of its scope, which is stopped whole when the agent ends. Without systemd (a container) that is not enough:
T3 Code ends (SIGKILL) every process it ever saw below an agent's command line, and every one with that command line's
mark in its environment (`T3CODE_CLAUDE_CLI`), when the agent's turn is over. So nothing that is to stay is started from
an agent's shell: a checkout's own servers (`dev.sh …-here`), the emulators and the adb server are started by `keepalive.sh`
([`own-start.sh`](../../../tools/agent/machine/own-start.sh)), `tools/dev/infra.sh restart <service>` stops the service
and has process-compose start it (`dev.sh infra`), and `keepalive.sh --start` has the desktop session's D-Bus start
keepalive itself. A server that ended says in the last line of its own log who stopped it, by which signal it was
killed, or with which code it ended.

A machine-wide setting lives in machine configuration and in `env-check.sh`, which the hourly `tools/agent/watchdog.sh` also runs.
`dev.sh api fresh` recreates the dev database (after a migration that already ran was edited).

The shared API (:58081) is built here from `origin/main`, because CI no longer publishes an image per push and
the Docker VM is off: `machine/dev-api-build.sh` (a worktree of its own, `target/dev-api`, the server binary
only), which leaves it beside `target/main/debug/tokuly` for `pull-main.sh` to put in place. Its start
applies the migrations; the database is kept. The watchdog starts the build in the background when the binary is older
than main's last backend or proto change and no build runs (`run/dev-api-refresh.log`), `pull-main.sh` when main's web and app
need a newer API, and an agent by hand right after merging a backend change that someone needs to see running; it builds nothing when
the binary already has main's last backend change (`run/dev-api.sha` names the commit of the one in place, `run/dev-api.next` of
one that waits).
`dev-api-from-ci.sh` (CI's image through the Docker VM) stays for a fresh box that has none yet.

## A new machine

Ubuntu 26.04 (x86-64) with `sudo` and, for the emulator, `/dev/kvm`. In this order; every step can be repeated:

```sh
export TOKULY_DEV_HOME=$HOME/tokuly-dev CARGO_INCREMENTAL=0 PATH=$HOME/.cargo/bin:$HOME/.local/bin:$PATH
sudo apt-get update && sudo apt-get install -y build-essential curl ca-certificates git gh gnupg locales python3
sudo locale-gen en_US.UTF-8                                                        # Postgres' databases use it
curl -sSf https://sh.rustup.rs | sh -s -- -y --default-toolchain none --profile minimal
curl -fsSL https://deb.nodesource.com/setup_26.x | sudo -E bash - && sudo apt-get install -y nodejs
sudo npm install -g pnpm@<the version in package.json's packageManager>
curl -LsSf https://astral.sh/uv/install.sh | sh
gh auth login && gh auth setup-git
git clone https://github.com/fa0311/better-tokuly.git ~/better-tokuly && cd ~/better-tokuly   # the main checkout
mkdir -p $TOKULY_DEV_HOME/{bin,wt,target,run,logs}
tools/agent/machine/provision.sh               # system packages, Chrome, ffmpeg, fonts, buf, the pinned Rust
tools/agent/machine/setup-build.sh             # sccache and the gates
pnpm install --frozen-lockfile && pnpm --filter @tokuly/api run generate
echo P_API=58081 >> $TOKULY_DEV_HOME/ports.env     # the shared API, which MediaMTX and LiveKit call back
tools/dev/infra.sh install && tools/dev/infra.sh up     # with ONNX Runtime: for CUDA where a card answers, else the CPU
tools/agent/machine/setup-android.sh           # after pnpm install: it reads React Native's NDK and CMake versions
tools/agent/machine/dev-api-build.sh           # the shared API, a quarter of an hour
tools/agent/machine/keepalive.sh --start
tools/agent/machine/env-check.sh               # every line must be ok, after a minute
```

Then the app's debug build ([below](#emulator-vm-gpu)), and `vm/create-vm.sh` where Docker has to run in a VM. Every
worktree runs the `pnpm install … generate` line once of its own: without the generated API a web build fails on
`./gen/…`. Things a machine may have of its own:

- **The shared web's port is taken** (`ss -ltn` may show nothing: under WSL's mirrored networking a Windows program
  on the port counts too, and answers): put `P_WEB=<free port>` into `$TOKULY_DEV_HOME/ports.env`. `dev.sh`,
  `keepalive.sh`, `env-check.sh` and `infra.sh` read it; write that port wherever this file says 53000.
- **WSL with mirrored networking**: a connection to a loopback port nobody listens on hangs instead of being
  refused. Give `curl` a `-m`, and start the emulator with `android.sh` before using `adb`: an `adb` that finds no
  server waits for minutes. A forward (`adb reverse`) to such a port hangs adb for every agent as soon as the
  app connects: start the server before forwarding its port (`adb` refuses otherwise). `dev.sh …-here-stop` takes
  the forwards of the server it stops away first; one stopped in another way needs that by hand.
  It also breaks about one new IPv4 loopback connection in 5000, by a reset or by never delivering what was sent, in
  any program; none in a network namespace of its own (`unshare -rn`), and none over `::1`. A test whose fake server is
  on `127.x.y.z` then fails with "Connection reset by peer" or a timeout: in the federation tests that reads
  `REMOTE_ACCOUNT_NOT_FOUND`, which is what the app says of a server that gives no usable answer.
  `cargo` hangs without a word in the same way while no sccache server runs (port 4227, `ss -ltn`): run
  `sccache --start-server` before the first build after a start of the machine.
- **An NVIDIA card under WSL**: the Windows driver is all it needs; install no Linux driver. There is no `/dev/nvidia0`:
  the card is behind `/dev/dxg`, and its libraries and `nvidia-smi` are in `/usr/lib/wsl/lib`, which WSL puts on the
  loader's path, though not on every shell's `PATH`. CUDA (screening, the cut-out) and NVENC (H.264, HEVC and, from the
  RTX 40 series on, AV1) work as on the development box; `env-check.sh` tries them. Where CUDA cannot run, screening
  falls back to the CPU by itself, and the cut-out answers that it is unavailable. `nvidia-smi` names no processes
  there: watch its memory and encoder load. If the card does not answer at all, the owner updates the NVIDIA driver on
  Windows, then runs `wsl --update` and `wsl --shutdown`.
- **No card for the emulator and browsers**: both then render in software, as CI does. Under WSL that holds with a
  card too. Mesa's Direct3D 12 driver (`GALLIUM_DRIVER=d3d12 MESA_D3D12_DEFAULT_ADAPTER_NAME=NVIDIA`, with an Xvfb
  display) does reach it, but the app's map then draws less than one frame a second in Chrome (15 in software; headless
  Chrome also hangs in one start of three), and the emulator with `-gpu host` boots and is too slow to use. Ubuntu's
  Mesa has no Vulkan driver over Direct3D (`dzn`).

## What keeps parallel agents from breaking the machine

The numbers are this box's; a Mac's are in [`mac.md`](mac.md#limits-on-a-mac). What the scripts read of a machine, and the
numbers that depend on it, are in `machine/machine.sh`; `machine/test.sh` tests the guards and the gates, and `--dry-run`
makes a guard say what it would do. The gates run from copies, which `setup-build.sh` puts in place and `pull-main.sh` renews.

| Limit | Guard |
|---|---|
| Memory: the container's 36 GiB (the kernel's OOM killer takes the largest process, shared services included; every process starts at `oom_score_adj` 800 and cannot lower it, so the order is made by raising: compilations 900, test browsers and the browser scripts 1000) | `memguard.sh` counts the headroom as limit minus anonymous, shared and unreclaimable kernel memory (page cache is not used memory) and below 2.5 GB stops the biggest of the test browsers, the worktrees' extra web servers and the compilers, never a browser or a server under 0.3 GB (its end frees nothing) and never a shared service (where only those are left it says so once a minute, with the largest processes, and the hourly watchdog passes that on); compilations wait for 3.5 GB of headroom before they start (`rustc-gate`), the big ones (test programs and the server, 4 GB counted for each) one after another with 5 GB left after their peak, at most 8 compilations at once; the kernel's counters `oom` and `oom_kill` are in `run/memory.prom` and `logs/oom-counters.tsv`, `env-check.sh` fails when `oom_kill` rose in the last hour |
| Type checks (`tsc`, 2.6 GB each) and test runs (the app's jest, the web's vitest) piling up beside the emulator | `tsc-gate` (pnpm's `scriptShell`, set by `setup-build.sh`): two at a time, each waits for 5.5 GB of headroom, and runs at `oom_score_adj` 900 |
| The same crates rebuilt per agent | sccache behind the gate, shared across worktrees; what is not used for some hours is pushed out at 30 GiB, or at what the machine was given with `TOKULY_SCCACHE_GB=<n> setup-build.sh` (more with the disk for it, less on a host short of room); the cache's server reads it when it starts: `sccache --stop-server` once no build runs |
| Disk: build directories grow fast | one `CARGO_TARGET_DIR` per checkout (`scratch.sh env`; `rustc-gate` refuses another checkout's), deleted when its PR merges (`scratch.sh drop`); `diskguard.sh` removes earlier builds and old incremental state and, when room is short, whole directories: those of checkouts that are gone and a `backend/target` inside a checkout first, then what was not used for longest. Never one in use (cargo's own locks, a program of it that runs) or used within half an hour: when nothing else is left it says so (`run/diskguard.over`, which the watchdog prints) and somebody decides |
| Disk on a virtual machine (WSL2): `df /` shows the virtual disk's limit, not what the host's drive has left, and a deleted file's space does not go back to the host until the virtual disk is compacted with the machine stopped; a full host drive stops the whole machine | `~/tokuly-dev/diskguard.env` names the host's drive (`DISKGUARD_HOST_PATH=/mnt/<letter>`), the free space to keep (`DISKGUARD_THRESHOLD_GB`) and a limit for all build directories together (`DISKGUARD_TARGETS_MAX_GB`: 320 for eight slots. Measured: 3 GB for one crate's tests, 8 GB with the server's, 32 to 53 GB in a slot that changes many crates; so eight at 35, and 40 for the shared API and the copies of other machines); before a large build look at `df -h` of the host's drive, not of `/`; write nothing large that is only deleted again |
| A few Android emulators for everyone | `android.sh use` gives a command one that is free; `machine/emulator-lock` wraps adb and maestro: outside `use`, installs, `adb reverse` and Maestro runs wait for the lock of the emulator they name; a flow ends with the run that started it, by its PID, before anybody else gets the emulator; one nobody has used for twenty minutes stops |
| Gradle builds | `one-android-build.gradle` (in `init.d` of the Gradle home `android.sh env` names) runs one at a time |
| CPU: a hundred browsers from parallel Playwright runs starve every test | `e2e/machine-gate.ts` (from `playwright.config.ts`): two runs at a time, three workers each (`TOKULY_E2E_RUNS`, `TOKULY_E2E_WORKERS`, `$TOKULY_DEV_HOME/e2e-gate.json`), one worker less for every emulator that runs, one run with WebGL on the GPU instead of SwiftShader; `dev.sh web-build-here` builds one at a time |
| PostgreSQL's connections: six test runs at once want more than two hundred | the testkit lets as many tests of the whole machine run at once as the server carries and keeps a quarter for servers, 22 each ([`testing.md`](../../develop/testing.md#backend)); `infra.sh up` says when a server started by an older script allows fewer than it should |
| Test leftovers (NATS streams, databases) | testkit removes them at exit, and those of a killed run when the next one starts |
| The shared services going down | they run detached, each in a session of its own, below builds in the OOM killer's order (`oom_score_adj`); process-compose starts one again that ended or does not answer, and `keepalive.sh` process-compose; every kill the tools make is in `logs/kills.log` with who asked (`stop_one` and `infra.sh` stop only the process they started) |

When the watchdog reports builds killed by memguard, agents looping for free memory, or two agents on one
emulator or port, decide who builds and who waits or moves the job to CI, and fix the cause in the tools
instead of letting each agent retry.

## Memory budget

The container's limit is 36 GiB; the numbers are measured peaks, and what is not used by the first rows is the
headroom a Rust build (the generated API crate: 3 to 6 GB, ordinary crates 0.2 to 0.7 GB each, eight at once) needs.

Rebuilding the shared API (`dev-api-build.sh`) is one more big compilation (about 13 GB at its peak, a quarter
of an hour), at most one at a time and behind `rustc-gate` like any other: it waits for the headroom and does
not add a row. Its `target/dev-api` is about 13 GB of disk.

| What | GiB |
|---|---|
| Kernel, slab, page tables, shared memory | 2.5 |
| Postgres, ClickHouse, NATS, Valkey, RustFS, Meilisearch, MediaMTX, LiveKit, Mailpit | 3.0 |
| Shared development API (debug binary), shared Vite, shared Metro | 2.5, 2.0, 1.5 |
| Android emulator, while it runs (stops after twenty idle minutes) | 4.5 |
| sccache, the desktop session (Kasm), agents' own shells and tools | 1.2, 3.0, 2.5 |
| Browser tests: two runs, three workers each (two with the emulator), one browser each at about 1.4 GB | 8.4 (5.6) |
| One extra Vite and one extra Metro, when someone uses them | 1.6, 1.5 |
| **With the emulator** (without the extras) | **28.3** |

With the emulator that leaves 7.7 GB under the limit, 4.7 GB when both extras run: a Rust build then waits at the
gate. Without the emulator the browsers may take 8.4 GB and 7.9 GB are left. An agent does not add a process of its
own kind (a second Metro, a Vite beside the shared one, a browser outside the gate): the budget is a sum and every
addition takes a build's room. The shared ClickHouse has the bounds the stack ships
(`infra/clickhouse/memory.xml` and `users.xml`, 2.25 GB in all) and thread pools sized for one developer
(`tools/dev/infra.sh`, `clickhouse_users`); a change takes effect when it is restarted.

The kernel has killed processes at the limit (the `oom_kill` counter; once the shared API, the emulator and two
Node processes together). The counters rising again means the budget is exceeded, whoever is to blame; a service
that vanished is in `logs/deaths/`, and `keepalive.log` says whether the kernel's OOM killer ran at the time.

## Emulator, VM, GPU

- **Android** (needs `/dev/kvm`; with a card the emulator renders with `-gpu host`, 0.1 cores idle against 0.5 in SwiftShader, and
  `TOKULY_EMULATOR_GPU=swiftshader_indirect` goes back to software): `setup-android.sh` installs the JDK, SDK, CI's system image, the AVDs and
  Maestro under `$TOKULY_DEV_HOME`. `tools/agent/android.sh start`, then `android.sh use <command…>`; `small` and
  `fold` run a command on a small phone or a foldable instead; `status` lists the emulators and who holds them. Every
  run finds the emulator in [the same state](#the-state-of-an-emulator). Against the
  local stack, build with `EXPO_PUBLIC_TOKULY_URL=http://localhost:<web port>` and `adb reverse` that port plus
  the realtime, media and LiveKit ports the API hands out.
- **The app's debug build** is a development client built for the local stack
  (`EXPO_PUBLIC_TOKULY_URL=http://localhost:53000`; Metro puts its own address into the bundle, so the same APK serves another `P_WEB`), left as `$TOKULY_DEV_HOME/android/builds/tokuly-debug-<sha>.apk`; its
  JavaScript comes from Metro (`dev.sh metro`, :58085, kept up by process-compose, serving main). Install and open it:
  `tools/agent/android.sh use bash -c 'adb install -r ${TOKULY_DEV_HOME:-$HOME/tokuly-dev}/android/builds/tokuly-debug-*.apk; for p in 53000 58082 9000 7880 8888 8889 58085; do adb reverse tcp:$p tcp:$p; done; adb shell am start -a android.intent.action.VIEW -d "exp+tokuly://?__expo_url=http%3A%2F%2Flocalhost%3A58085" app.tokuly.mobile'`
  (the first start bundles for a few minutes). Maestro flows run against it with
  `--env SERVER=http://localhost:53000 --env DEV_CLIENT_URL='exp+tokuly://?__expo_url=http%3A%2F%2Flocalhost%3A58085'`.
  The screenshot gallery of the app ([`testing.md`](../../develop/testing.md#screenshot-gallery)) runs against the same client,
  with those ports reversed, beside the web's shots of the same run (a full run holds the emulator about an hour; `--only` for the
  areas a change touched):

  ```sh
  eval "$(tools/agent/scratch.sh env)"
  export TOKULY_WEB_URL=http://localhost:<a production build> \
    DEV_CLIENT_URL='exp+tokuly://?__expo_url=http%3A%2F%2Flocalhost%3A58085'
  pnpm --filter @tokuly/web screens --run <name> --only chat,notes
  tools/agent/android.sh use pnpm --filter @tokuly/mobile screens --run <name> --only chat,notes
  ```

  When a native module, a patch of one, `app.config.ts` or the Expo SDK changed since the APK on disk (a change of JavaScript
  alone needs no build: Metro serves it), once that is on `main`: `tools/agent/machine/debug-build.sh`. It builds `origin/main` in a
  worktree of its own (`$TOKULY_DEV_HOME/wt/debug-apk`), for this machine's processor only, and puts the APK in the place of the one before; the next
  `android.sh use` on each emulator installs it by itself. It runs on without the agent that asked; `debug-build.sh --wait` says how it
  ended (cut short, it is asked again), as does the last line of `$TOKULY_DEV_HOME/logs/debug-build.log`. One at a time, checkout and build
  together: a second one waits. Nobody
  checks out or builds in that worktree by hand. From nothing a build takes 8 minutes, and with what the last one left less.
  Gradle takes a machine-wide lock besides (`one-android-build.gradle`), for the builds of every checkout; no emulator is needed to build.
- **Docker**: a Debian VM with Docker Engine: `vm/create-vm.sh` once (a minute), then `$TOKULY_DEV_HOME/vm/start-vm.sh`
  and `ssh-vm.sh '<command>'` (over a free port that each start picks, in `ssh-port`). Off again: `ssh-vm.sh 'sudo poweroff'`.
- **The walk with a real Mastodon and Misskey** ([testing.md](../../develop/testing.md#against-a-real-mastodon-and-misskey))
  runs whole inside that VM, with the files it needs copied there (4 GB of its memory in use, 9 GB of its disk until `down --images`). This box
  builds for the Ubuntu the walk's image has:

  ```sh
  eval "$(tools/agent/scratch.sh env)"; ssh_vm=$TOKULY_DEV_HOME/vm/ssh-vm.sh
  (cd backend && cargo build -p tokuly-server --bin tokuly)
  strip -g -o $TOKULY_SCRATCH/tokuly $CARGO_TARGET_DIR/debug/tokuly
  $ssh_vm 'mkdir -p tokuly && cat > tokuly-bin && chmod +x tokuly-bin' < $TOKULY_SCRATCH/tokuly
  tar c compose.dev.yaml infra tools/dev/fediverse.sh tools/dev/fediverse apps/web/e2e/fixtures | $ssh_vm 'tar x -C tokuly'
  $ssh_vm 'cd tokuly && TOKULY_BIN=~/tokuly-bin tools/dev/fediverse.sh up'
  $ssh_vm 'cd tokuly && TOKULY_BIN=~/tokuly-bin setsid nohup tools/dev/fediverse.sh walk > ~/walk.log 2>&1 &'
  $ssh_vm 'timeout 580 tail -n +1 -f walk.log'   # again until its last line says how many failed
  ```

  Another binary: `down` first (its database may be newer), then the third line and all after it.
- **GPU** (RTX 3080 Ti, 12 GB, shared with the production server and the development API's models): headless Chrome
  renders WebGL2 on it with `--use-angle=vulkan` (`--use-gl=angle --use-angle=gl-egl` and `--enable-gpu` land on
  llvmpipe here). One test browser holds about 170 MB of it, the emulator on `-gpu host` another 170. ML runs keep their environment, datasets, caches and checkpoints under `$TOKULY_DEV_HOME/ml/`, never
  in the repository, and use only public data or `tokuly news-training-export` output of the dev database.
- **The Android release key** ([`release.md`](../release.md#the-android-release-key)): `android-release.p12`
  (PKCS12) and `android-release.env` in `$TOKULY_DEV_HOME/secrets/`, mode 600.

### How many emulators

A machine runs at most as many as the number in `$TOKULY_DEV_HOME/emulators` says. `setup-android.sh` writes it when it
is missing, from the cores and the memory (`emulators_that_fit` in `machine/emulators.sh`): this box gets 1, since
everything else here needs its memory. To change it, write another number there and run `setup-android.sh` again, which
makes the missing virtual devices.

Each emulator has its own virtual device, app and data. `android.sh use` takes one that runs and is free, starts another
when there is none, forwards the shared servers' ports (and no others) to one that another checkout used before, and
installs the newest shared debug build where the app is missing, older, or another checkout's own build. When all are in use, commands wait in line. One Metro serves
all of them.

A command that holds an emulator and has not called adb or maestro for ten minutes, with no flow of its own running, is stopped and the emulator is the
next one's (`logs/kills.log` says so, and so does the command's own output). Wait for a build or an answer before `android.sh use`, not inside it; a Metro comes with `--metro`.
`android.sh status` says who holds each one, since when, and when it was last used.

### The state of an emulator

Every `android.sh use`, `small` and `fold` begins with the system and its keyboard in English (en-US, as on CI), the light theme,
navigation by gestures, fonts, display and animations at their normal size and speed, turning with the device, the
network on, no accessibility service or colours, no dialog that a system app "keeps stopping" (Bluetooth's and the launcher's
do in this image; a crash of the app is in `logcat -b crash`), and the app in the system's language
([`emulator-state.sh`](../../../tools/agent/machine/emulator-state.sh)). What the command changes of it is put back as it ends; a
command that was killed is made up for by the next `use`, and either says what it put back. It looks again after that, and a command does not start on an emulator that is still not so.
Looking takes half a second, another language about ten, since the system starts again for it.

- A run in Japanese asks for it: `android.sh use --language ja-JP <command…>`. The keyboard is Japanese too, and what a flow
  types becomes kana: to sign in first, begin in English and call `android.sh locale ja-JP` within the command. The first time
  it is shown on an emulator it asks for its layout (`スキップ` leaves the twelve keys).
- The app and what it keeps stay as the last run left them: a flow that needs a fresh app says so (`clearState`, which
  `maestro/subflows/launch.yaml` does).
