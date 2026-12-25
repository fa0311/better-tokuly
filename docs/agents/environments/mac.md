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
`~/.rustup` and Homebrew, nothing starts at login, and an agent stops what it started when it is done.

### Setting it up

In this order; every step can be repeated. Xcode is not needed. Google Chrome, which the browser tests use, is
installed as an app.

```sh
brew install node rustup sccache flock coreutils buf gh rsync ffmpeg-full python
# In ~/.zshrc, after everything else that changes PATH:
#   export PATH=$HOME/tokuly-dev/npm/bin:$HOME/.cargo/bin:$HOME/.local/bin:/opt/homebrew/opt/ffmpeg-full/bin:/opt/homebrew/bin:$PATH
#   ulimit -n 65536
export TOKULY_DEV_HOME=$HOME/tokuly-dev CARGO_INCREMENTAL=0
rustup toolchain install <the version in backend/rust-toolchain.toml> --profile minimal -c clippy -c rustfmt
npm install -g --prefix $TOKULY_DEV_HOME/npm pnpm@<the version in package.json's packageManager>
gh auth login && gh auth setup-git
git clone https://github.com/fa0311/better-tokuly.git ~/better-tokuly && cd ~/better-tokuly   # the main checkout
mkdir -p $TOKULY_DEV_HOME/{bin,wt,target,run,logs}
tools/agent/machine/setup-build.sh             # sccache and the compiler gate
pnpm install --frozen-lockfile && pnpm --filter @tokuly/api run generate
printf 'P_API=58081\nP_WEB=53000\nP_TILES=58090\n' >> $TOKULY_DEV_HOME/ports.env
tools/agent/machine/setup-android.sh           # the JDK, the SDK, the virtual devices, Maestro
```

Then start the servers as below, build the app's debug build ([`linux.md`](linux.md#emulator-vm-gpu)) and run
`tools/agent/machine/env-check.sh`: every line is `ok` or `note`.

### Every day

Nothing keeps the servers up (`keepalive.sh` is for Linux): start what is missing, from the main checkout.

```sh
TOKULY_DEV_TILES=1 tools/dev/infra.sh up   # the backing services and the map's tiles
tools/agent/machine/dev-api-build.sh       # builds the shared API (:58081) from origin/main when it is old, and starts it
tools/agent/machine/dev.sh api             # starts it when the build was not needed
tools/agent/machine/dev.sh web             # the shared web (:53000)
tools/agent/machine/dev.sh metro           # Metro for the app's debug build (:58085)
```

The shared web must run for every other web server and for the app: the API links media and map tiles on its address,
and without it a map is empty and pictures are missing. `dev.sh stop` stops the API and the web,
`tools/agent/android.sh stop` the emulators (an idle one stops by itself after twenty minutes) and
`infra.sh down` the services. Live streams also need `TOKULY_DEV_MEDIAMTX=1` in the first command.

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
- **No guards**: `memguard.sh`, `diskguard.sh`, `keepalive.sh` and `tsc-gate` read what only Linux has, and macOS
  compresses memory and swaps before it kills anything. So count the heavy work yourself: two agents that build
  Rust or run browsers at once, besides whoever holds an emulator, and one type check at a time.
- **Database tests** of several agents share PostgreSQL's connections as on Linux
  ([`testing.md`](../../develop/testing.md#backend)). A PostgreSQL that an older script started allows fewer than it
  should: `infra.sh up` starts it again when nobody is connected, and otherwise says who is (each server of `dev.sh`
  has 22, in the database of its checkout): `tools/dev/infra.sh restart postgres` once those are stopped.
- **Several emulators**: `android.sh use` gives a command one of its own ([`linux.md`](linux.md#how-many-emulators)). A Mac
  runs one for every 4 cores, and beyond the first one for every 6 GB of memory above 16, 3 at most: 3 with 12 cores
  and 36 GB. Measured there with flows running on two while a third was in use as well: each emulator takes 0.9 cores on average
  and 2.4 at its peak, and 4.4 GB of memory (3.6 without what macOS can take back); the Maestro run beside it another
  0.3 GB and 0.1 cores. With all three, 56 % of the memory was free on average and 40 % at the lowest. From a stop to a command that runs takes a
  minute.
- **An emulator** runs arm64 images on the Hypervisor framework and draws on the Mac's GPU. The debug build is
  made as [`linux.md`](linux.md#emulator-vm-gpu) says, with `-PreactNativeArchitectures=arm64-v8a`. Gradle's home and
  Maestro are in `$TOKULY_DEV_HOME`, apart from the owner's own (Maestro still writes its logs to `~/.maestro`): run `eval "$(tools/agent/android.sh env)"` before
  Gradle, or it builds without the machine's limits. That line also points `adb` at an emulator, so a phone on the
  cable is left alone.
- **Browser tests** draw the map in software, as in CI.
- **After a `brew` upgrade** of a library, a program built against the old one can fail to start (`Library not
  loaded`): `node`, or `ffmpeg`. `brew upgrade` that program.
- **ffmpeg** is Homebrew's `ffmpeg-full`: the plain `ffmpeg` has no WebP encoder, and every upload of a video fails.
  Homebrew does not link it, so its directory goes on `PATH` before the API starts.
- **Signed commits**: where the owner's git configuration signs commits, the key must be unlocked first, and only
  the owner can type its passphrase. Ask before the work is ready to commit; do not switch signing off.
- Docker, the VM, the GPU models and `apps/studio`'s Linux packages stay on the Linux box.
