# Mac: the Mac agent

The Mac agent works on macOS with Xcode and the iOS simulator. It shares the GitHub account with the Linux
agents; its issues carry `agent:mac` and its branches start with `codex/`
([`collaboration.md`](../collaboration.md)).

## Its lane

- Serious iOS problems that the CI end-to-end runs cannot show. The iOS app is built for the simulator and its
  Maestro flows run nightly on GitHub's macOS runners (`ios.yml`, `ios-e2e.yml`); what those show is a Linux
  lane's to fix.
- Images and visual design: app icons, splash screens, illustrations.
- Anything CI can check or not specific to iOS stays on a Linux lane ([`linux.md`](linux.md)).

## Running Tokuly on the Mac

- There is no Docker: the stack runs natively with `tools/ci/native-stack.sh <tokuly binary>` (the services of
  `tools/dev/infra.sh`, then `tokuly migrate` and `tokuly all`), as `ios-e2e.yml` does.
- `tools/agent/watchdog.sh` runs here too; instead of the Linux machine checks it reports the macOS version,
  free disk and whether Xcode's command-line tools are selected.

## As a development machine

A Mac with Apple silicon can also do what the Linux box does: Rust builds, the web in a browser, the app on an
Android emulator. An agent that works there on a Linux lane's issue follows
[`linux.md`](linux.md#every-agent-on-this-box), except for what this section says. The scripts are the same, and
state outside the repository lives under `$TOKULY_DEV_HOME` (default `~/tokuly-dev`) here too.

The Mac may be someone's everyday computer. So everything of the project stays in that directory, `~/.cargo`,
`~/.rustup`, Homebrew and pnpm's settings, nothing starts at login unless somebody asks for it
([below](#every-day)), and an agent stops what it started when it is done.

### Setting it up

In this order; every step can be repeated. It needs [Homebrew](https://brew.sh), which brings the command-line tools;
Xcode is not needed.

```sh
# In ~/.zshrc, after everything else that changes PATH:
#   export PATH=$HOME/tokuly-dev/npm/bin:$HOME/.cargo/bin:$HOME/.local/bin:/opt/homebrew/opt/ffmpeg-full/bin:/opt/homebrew/opt/rustup/bin:/opt/homebrew/bin:$PATH
#   ulimit -n 65536
brew install gh && gh auth login && gh auth setup-git
export TOKULY_DEV_HOME=$HOME/tokuly-dev CARGO_INCREMENTAL=0
git clone https://github.com/fa0311/better-tokuly.git ~/better-tokuly && cd ~/better-tokuly   # the main checkout
mkdir -p $TOKULY_DEV_HOME/{bin,wt,target,run,logs}
tools/agent/machine/provision.sh               # the packages (machine/Brewfile), the pinned Rust and pnpm; upgrades nothing
tools/agent/machine/setup-build.sh             # sccache and the gates, with this machine's numbers
pnpm install --frozen-lockfile && pnpm --filter @tokuly/api run generate
printf 'P_API=58081\nP_WEB=53000\nP_TILES=58090\n' >> $TOKULY_DEV_HOME/ports.env
tools/agent/machine/setup-android.sh           # the JDK, the SDK, the virtual devices, Maestro
```

Then build the shared API and start everything as below, build the app's debug build
([`linux.md`](linux.md#emulator-vm-gpu)) and run `tools/agent/machine/env-check.sh`: every line is `ok` or `note`.

### Every day

```sh
tools/agent/machine/dev-api-build.sh       # the shared API (:58081) from origin/main, when it is old
tools/agent/machine/keepalive.sh --start   # the backing services, the shared API, web and Metro, and the guards
```

`keepalive.sh` and process-compose do here what they do on Linux ([`linux.md`](linux.md#after-the-container-is-recreated)): they
start what went down again, and stop an extra Vite or Metro nobody uses. Run from the main checkout, it lasts until the
machine restarts. `keepalive.sh --stop` ends it and the guards; `dev.sh stop` then stops the API, the web and Metro,
`tools/agent/android.sh stop` the emulators and `infra.sh down` the services (while keepalive runs, it starts them again).

Run `--start` in a terminal of your own, not from an agent: T3 Code ends every process that came from an agent's command
line when its turn is over ([`linux.md`](linux.md#after-the-container-is-recreated)), and D-Bus, which starts keepalive
in the Linux container, is not here. Under a keepalive of yours the servers an agent asks for (`dev.sh …-here`), the
emulators and the adb server stay. While one runs, `--start` hands over to a new one that it starts itself, so an agent
may restart it.

It also outlasts a logout, and goes on starting servers, but what it starts then has no desktop session: an emulator draws
with the software renderer, and a Metro with `--watch` ends with `EMFILE`, since macOS tells of changed files only inside a
session. A new one that it hands over to has none either. So after a logout, in a terminal of your own:
`keepalive.sh --stop`, then `--start`; the servers stay meanwhile. Where there is no session `tools/dev/detached` gives
what it starts the system's public root certificates (`SSL_CERT_FILE=/etc/ssl/cert.pem`): the API finds no others there and would
not start without.

`keepalive.sh --at-login` also starts it at every login, as the launchd agent `app.tokuly.keepalive`; `--no-login` takes
that back. It is for a Mac that is there for development: on one that someone also uses for other things, all of this
would run whenever they log in, so start it by hand.

`memguard.sh`, `diskguard.sh` and `keepalive.sh` take `--dry-run`: they then only say what they would stop, remove or
start. Try a change to one that way first, beside the ones that run. Once a pull brings the change they start again
with it by themselves ([`linux.md`](linux.md#after-the-container-is-recreated)).

### What is different here

- **Open files**: a shell starts with a limit of 256, at which database tests and Metro fail. An agent's shell does
  not always read `~/.zshrc`: `eval "$(tools/agent/scratch.sh env)"` raises the limit with the checkout's other
  settings ([`linux.md`](linux.md#every-agent-on-this-box)); set `PATH` yourself.
- **bash** is version 3.2 (`/bin/bash`). A script for both systems does without `declare -A`, `mapfile`, `${x,,}` and
  `exec {fd}>`, guards an empty array under `set -u` (`${a[@]+"${a[@]}"}`), and uses no option only GNU's or only
  BSD's tools have.
- **Python**: macOS's own `python3` (3.9) is too old for `tools/ci/domain-boundaries.py`, which reads TOML with the
  standard library (3.11). Homebrew's comes first with the `PATH` above.
- **Rust builds** go through `rustc-gate` as on Linux: big compilations wait for memory, and all agents share one
  cache. Free memory is the free pages and the file cache of `vm_stat`; while macOS reports normal memory pressure
  an ordinary compilation does not wait. The gate needs Homebrew's `flock` on `PATH`.
- **Limits and guards** are those of Linux ([`linux.md`](linux.md#what-keeps-parallel-agents-from-breaking-the-machine)),
  with this machine's numbers and signals ([below](#limits-on-a-mac)).
- **Database tests** of several agents share PostgreSQL's connections as on Linux
  ([`testing.md`](../../develop/testing.md#backend)). A PostgreSQL that an older script started allows fewer than it
  should: `infra.sh up` starts it again when nobody is connected, and otherwise says who is (each server of `dev.sh`
  has 22, in the database of its checkout): `tools/dev/infra.sh restart postgres` once those are stopped.
- **Several emulators**: `android.sh use` gives a command one of its own ([`linux.md`](linux.md#how-many-emulators)). A Mac
  runs one for every 4 cores, and beyond the first one for every 6 GB of memory above 16, 3 at most: 3 with 12 cores
  and 36 GB. Measured there with flows running on two while a third was in use as well: each emulator takes 0.9 cores on average
  and 2.4 at its peak; the Maestro run beside it another 0.1. Its memory grows with use, to 6.3 GB, so all three run only
  while little else does ([what fits together](#what-fits-together)). From a stop to a command that runs takes a minute.
  A fourth stays out (tried on 31 December 2026): beside three with their Metros, the web server and one browser run, which take 26 of the
  32 GB there are for us, its 6.2 do not fit. In half an hour of six checkouts' work three ran at 77 of 85 looks, and a fourth would have fitted at 5.
  Every run finds one [in the same state](linux.md#the-state-of-an-emulator), whatever the run before did.
- **An emulator** runs arm64 images on the Hypervisor framework and draws on the Mac's GPU, which macOS lends to a desktop
  session only. Where nobody is logged in at the desktop, or what starts it came over SSH (`launchctl managername` says
  another word than `Aqua`) or is a keepalive from before a [logout](#every-day), it draws with the software renderer. The debug build is
  made as [`linux.md`](linux.md#emulator-vm-gpu) says, with `-PreactNativeArchitectures=arm64-v8a`. Gradle's home and
  Maestro are in `$TOKULY_DEV_HOME`, apart from the owner's own (Maestro still writes its logs to `~/.maestro`): run `eval "$(tools/agent/android.sh env)"` before
  Gradle, or it builds without the machine's limits. That line also points `adb` at an emulator, so a phone on the
  cable is left alone.
  An emulator's process can end by itself as a watch party's video starts (three traced runs of `group-rooms`, 2026-12):
  the flow then fails with the device gone, not with a screen. And the development build's JavaScript can stand still
  for up to 5.6 s on a busy machine, longer with a debugger attached: an answer that is late there is not late in the app.
- **Browser tests** draw the map in software, as in CI. When a test of the map fails while the machine is
  busy, a try on the GPU (`TOKULY_E2E_CHROME_FLAGS=--use-angle=metal`), about five times as fast, tells load from a fault.
- **Every Chrome we start keeps its notifications to itself**: all of a Mac's share the notification centre, and one
  that closes empties it, for whoever sits there too. So whatever starts one takes its arguments from `chromeArgs` or
  `plainArgs` in [`machine-gate.ts`](../../../apps/web/e2e/machine-gate.ts), a test's own `launchOptions` included: without them it
  does not start, and says why.
- **After a `brew` upgrade** of a library, a program built against the old one can fail to start (`Library not
  loaded`): `node`, or `ffmpeg`. `brew upgrade` that program.
- **ffmpeg** is Homebrew's `ffmpeg-full`: the plain `ffmpeg` has no WebP encoder, and every upload of a video fails.
  Homebrew does not link it, so its directory goes on `PATH` before the API or the tests of
  `tokuly-media` start.
- **Signed commits**: where the owner's git configuration signs commits, the key must be unlocked first, and only
  the owner can type its passphrase. Ask before the work is ready to commit; do not switch signing off.
- Docker, the VM, the GPU models and `apps/studio`'s Linux packages stay on the Linux box.

### Limits on a Mac

`tools/agent/machine/machine.sh` reads the machine for all of them, and counts how many heavy jobs of a kind fit: the
Linux box's numbers, which belong to 16 cores, by the cores of this machine, and type checks by its memory. With
12 cores and 36 GB:

| Kind | At once | Linux box |
|---|---|---|
| Compilations of all builds together (`rustc-gate`); of one build (cargo's `jobs`) | 6; 4 | 8; 6 |
| Type checks; runs of jest or vitest (`tsc-gate`) | 2; 2, one for every 18 GB: a check takes 1.9 GB and 3 cores for some seconds, the app's jest 8 GB and 4 cores for 73 s | 2; 2 |
| Workers of one run of the app's jest or the web's vitest | 4, 40 % of the cores | 6 |
| Browser test runs; workers of each (`e2e-gate.json`), one less for every emulator that runs | 2; 2 | 2; 3 |
| Native compilers of the one Android build (`ninja`); Gradle workers | 4; 3 | 6; 4 |

These numbers and [what fits together](#what-fits-together) are the only limits: no build runs at a lower priority. On a busy machine `taskpolicy -c utility` made one 3 to 8
times slower (jest: 443 s, without it 158 s, and 73 s when little else runs) and a job of 0.4 s beside it only 0.07 s
faster; `nice` changed nothing.

- **Memory**: macOS compresses and swaps before it kills anything, so free memory says nothing. `memguard.sh` acts when the kernel
  reports a memory pressure of `warning` for a minute, or when 2 GB went to swap within a minute (measured: jest with a
  worker per core brought a warning of less than half a minute, no swap, and it ended with the job); at `critical` it also stops small compilers. As on Linux it stops
  the biggest first of the test browsers, the worktrees' web servers and the compilers, a browser or a server under 0.3 GB
  never (its end frees nothing; by the kernel's count, since `ps` shows 0 MB for a server of 400 that waited half a minute), and only what belongs to the project: a browser or a build of the owner's is left alone. Whatever is
  stopped is in `logs/kills.log`, and a checkout's own server that is gone says in the last line of its own log
  (`logs/web-<name>.log`, `api-`, `metro-`) who stopped it and why, by which signal it was killed, or with which code it ended.
- **Disk**: `diskguard.sh` goes by the free space `df` shows for the data volume, which leaves out what macOS would purge.
- **A Metro of `android.sh use --metro` does not watch the files**: after an edit or a checkout the app goes on with the old
  code. Start it again (`tools/agent/machine/dev.sh metro-here <name> <port> --watch`), then stop and open the app: one that
  took the change while it ran lays out its fields wrongly.
- **Load**: the load average counts threads that wait for a core for a moment, and one test browser that draws the map
  in software has dozens. A load of 20 with cores idle is not an overload: look at `top`'s idle share.

#### What fits together

macOS never says that memory is out, and then `memguard.sh` stops a server or a browser in the middle of somebody's
run. So whoever starts a heavy job asks first whether it fits beside those that run (`wait_for_room` in `machine.sh`),
and waits, saying for what:

```
room: an Android build (9.2 GB) does not fit beside a run of the app's tests (6.3 GB), 3 emulators (18.5 GB), a Metro (1.2 GB): together more than the 32.0 GB there are for us; waiting
```

Heavy jobs may take 32 of the 36 GB (all but 4), each counted at its most, which they never are together. Measured on
2026-12-30 with up to three browser test runs (7 workers) beside three emulators, a look every 4 to 20 seconds:

| All at their most, added up | Looks | What they held, mean and highest | The kernel warned |
|---|---|---|---|
| up to 31 GB | 193 | 26 GB, 30 GB | 0 |
| 32 to 35 GB | 127 | 27 GB, 31 GB | 0 |
| 37 to 40 GB | 37 | 29 GB, 32 GB | 6, for seconds each |

Nothing was written to swap, and `memguard.sh` had nothing to do. So the kernel warns from about 31 GB really held (the
same as in the morning's 340 looks: above 30 GB in 30 of 32). Not measured near the limit: an Android build.

What each takes at its most, by the kernel's own count (`footprint`, or `top`'s `mem`; `ps` leaves out what is
compressed or in swap, two thirds of an idle emulator):

| | GB |
|---|---|
| An emulator, after an hour of use (4.4 after its start) | 6.3 |
| An Android release build: the app's bundle 6.3, Gradle with Kotlin's daemon 2 to 7, compilers 1.2 | 9.4 |
| A run of the app's tests | 6.5 |
| A browser test run with one worker, two, three (1.2, 2 and 3.3 in the middle of it; 1.3, 1.2 and 2.1 cores) | 1.8; 3; 4.2 |
| A Rust build, without the generated API crate | 2.5 |
| A web build | 2.3 |
| Metro; a development web server | 1.2; 1.3 |
| Not counted: a type check 1.7, the web's unit tests 1.1, a Maestro run 0.5, an API server 0.3, a production web server 0.1 | |

So beside the shared web and Metro there fit:

- **three emulators** with a Metro each, a web build **and** two browser test runs of one worker, which is what a run
  takes by itself beside emulators (`--workers` makes it more, and it is counted so);
- **two emulators** with a Metro each, and the app's tests with a browser test run, **or** an Android build;
- **one emulator** with a Metro, and an Android build with the app's tests and a web build.

- Who waits stands in one line. A job that fits goes past a bigger one that does not, for ten minutes; then the bigger
  one goes next: no build or test run starts before it if that keeps it waiting, and if it waits for the room of an
  emulator, the first that is let go is stopped, not handed to the next run. While somebody waits, an emulator nobody
  holds stops at once instead of after twenty minutes, and `android.sh use` takes one that runs instead of starting
  another.
- What is started past the gates (`pnpm exec jest`, `gradlew` of a Gradle home without our settings) is counted and
  does not wait. `TOKULY_ROOM_MB=<n>` is another room for one command; empty, it waits for nothing.
- An idle Gradle daemon with Kotlin's keeps 7 GB and is counted. By default it stays for three hours;
  `setup-android.sh` makes it two minutes.

**Measured** over twenty minutes with all guards acting, five agents at work and three emulators (two runs of the app's
jest among it):

| | Lowest | Mean | Highest |
|---|---|---|---|
| Load | 17 | 38 | 56 |
| Cores in use, of 12 | 6.5 | 11.5 | 12 |
| Memory the kernel calls free | 51 % | 67 % | 76 % |
| Swap | 2.14 GB | 2.15 GB | 2.15 GB |

Memory was never short: no warning, nothing swapped out, nothing stopped. The processor was: the emulators took 1.8
cores, test browsers 1.6, compilers 1.5. The tests that failed under that load are why the unit tests have slots and
fewer workers: with one per core two of the web's 708 failed, with four all pass at a load of 60, 8 seconds later. Not
behind a slot: the browser of a test run that draws the map in software (up to 5 cores for two runs), an extra Metro
while it bundles (3 cores; `dev.sh` allows one) and Spotlight (1 core while files change).
