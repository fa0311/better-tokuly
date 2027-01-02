#!/usr/bin/env bash
# Checks that the machine-wide build and safety set-up is actually in effect, not just
# configured somewhere. Prints one line per check; exits non-zero if any check fails.
# Run by the lead's hourly watchdog and after every restart. On macOS the checks of what exists only on
# Linux (the OOM killer, Tauri's packages, ONNX Runtime) are left out.
: "${TOKULY_DEV_HOME:=$HOME/tokuly-dev}"
set -u
# shellcheck source=tools/agent/machine/machine.sh
. "$(dirname "$(readlink -f "$0")")/machine.sh"
# shellcheck source=tools/agent/machine/servers.sh
. "$(dirname "$(readlink -f "$0")")/servers.sh"
# shellcheck source=tools/agent/machine/emulators.sh
. "$(dirname "$(readlink -f "$0")")/emulators.sh"
fail=0
ok()   { printf 'ok    %s\n' "$1"; }
bad()  { printf 'FAIL  %s\n' "$1"; fail=1; }
note() { printf 'note  %s\n' "$1"; }
linux() { [ "$(uname -s)" = Linux ]; }
mode() { stat -c %a "$1" 2>/dev/null || stat -f %Lp "$1"; } # GNU, BSD

# Every cargo build goes through the gate and sccache.
wrapper=$(cd "$(git -C "$(dirname "$(readlink -f "$0")")" rev-parse --show-toplevel)/backend" 2>/dev/null && cargo config get build.rustc-wrapper -Z unstable-options 2>/dev/null | tr -d '"' | sed 's/.*= *//')
[ -z "$wrapper" ] && wrapper=$(grep -E '^rustc-wrapper' "$HOME/.cargo/config.toml" 2>/dev/null | sed 's/.*= *"\(.*\)"/\1/')
if [ "$wrapper" = "$HOME/.cargo/bin/sccache" ]; then ok "cargo rustc-wrapper is the sccache gate"; else bad "cargo rustc-wrapper is '${wrapper:-unset}', expected $HOME/.cargo/bin/sccache"; fi
grep -q 'REAL=' "$HOME/.cargo/bin/sccache" 2>/dev/null && ok "~/.cargo/bin/sccache is the gate script" || bad "~/.cargo/bin/sccache is not the gate script"
[ -x "${TOKULY_DEV_HOME:-$HOME/tokuly-dev}/libexec/sccache" ] && ok "real sccache present" || bad "real sccache missing at $TOKULY_DEV_HOME/libexec/sccache"
[ "$(cat "${TOKULY_DEV_HOME:-$HOME/tokuly-dev}/libexec/sccache.patch" 2>/dev/null)" = "$(sha256sum < "$(dirname "$(readlink -f "$0")")/sccache-rust-basedirs.patch")" ] && ok "real sccache shares its cache across worktrees (sccache-rust-basedirs.patch)" || bad "real sccache is not built with the current sccache-rust-basedirs.patch: run setup-build.sh"
max=$("$HOME/.cargo/bin/sccache" --show-stats 2>/dev/null | awk '/Max cache size/{print $4,$5}')
# As set for this machine (`setup-build.sh`); the server reads it when it starts.
limit=$(sed -n 's/^size = //p' "${TOKULY_DEV_HOME:-$HOME/tokuly-dev}/libexec/sccache.toml" 2>/dev/null)
limit="$((${limit:-0} / 1073741824)) GiB"
if [ "$max" = "$limit" ]; then ok "sccache cache limit $max"; else bad "sccache cache limit '${max:-unknown}', set to $limit: run sccache --stop-server once no build runs"; fi

# The gates are copies: they and what they read of the machine are the repository's.
cmp -s "$HOME/.cargo/bin/sccache" "$(dirname "$(readlink -f "$0")")/rustc-gate" && cmp -s "$TOKULY_DEV_HOME/libexec/machine.sh" "$(dirname "$(readlink -f "$0")")/machine.sh" \
  && ok "at most $(gate_number rustc) compilations at once, and the gate is this checkout's" || bad "the installed gate or libexec/machine.sh is not this checkout's: run setup-build.sh"

# Type checks: pnpm's script shell is the gate (tsc-gate), and the installed copy is the repository's.
tsc_gate="${TOKULY_DEV_HOME:-$HOME/tokuly-dev}/libexec/tsc-gate"
if grep -qx "scriptShell: $tsc_gate" "$(pnpm_config)" 2>/dev/null && cmp -s "$tsc_gate" "$(dirname "$(readlink -f "$0")")/tsc-gate"; then
  ok "type checks and test runs take one of $(gate_number tsc) machine slots each and wait for memory (pnpm scriptShell: tsc-gate)"
else bad "pnpm's scriptShell is not the repository's tsc-gate: run setup-build.sh"; fi

# Android builds: one at a time (a Gradle lock) and a few native compilers each (ninja wrapped).
# A CMake version Gradle or sdkmanager installs later comes with an unwrapped ninja.
gradle_home="${TOKULY_DEV_HOME:-$HOME/tokuly-dev}/gradle"; [ -d "$gradle_home" ] || gradle_home=$HOME/.gradle
cmp -s "$gradle_home/init.d/one-android-build.gradle" "$(dirname "$(readlink -f "$0")")/one-android-build.gradle" && ok "Gradle builds take the machine-wide lock" || bad "$gradle_home/init.d/one-android-build.gradle missing or not the repository's: run setup-android.sh"
for n in "${TOKULY_DEV_HOME:-$HOME/tokuly-dev}"/android/cmake/*/bin/ninja; do
  [ -f "$n" ] || continue
  grep -q "NINJA_JOBS:-$(gate_number ninja)}" "$n" 2>/dev/null && [ -x "$n.real" ] && ok "ninja capped: $n" || bad "ninja not capped: $n (run setup-android.sh)"
done

# Is it used? Every real compilation (`rustc --crate-name ...`) must run under sccache: its
# parent is the sccache server (or the gate's flock). Probes from build scripts (`rustc -vV`,
# autocfg) have no --crate-name of a workspace crate and are ignored.
bypass=0
for pid in $(pgrep -x rustc 2>/dev/null); do
  args=$(ps -ww -o args= -p "$pid" 2>/dev/null) || continue   # the process may be gone
  case "$args" in *"--crate-name "*) ;; *) continue ;; esac
  case "$args" in *"/out/"*|*"build_script_"*|*"--crate-name ____"*) continue ;; esac
  parent=$(ps -o comm= -p "$(ps -o ppid= -p "$pid" | tr -d ' ')" 2>/dev/null)
  case "${parent##*/}" in sccache|flock) ;; *) bypass=$((bypass+1)); echo "      pid $pid parent '$parent': ${args:0:120}" ;; esac
done
if [ "$bypass" -eq 0 ]; then ok "every running rustc compilation goes through sccache"
else bad "$bypass rustc compilation(s) bypass sccache (see above)"; fi

# The pinned Rust (backend/rust-toolchain.toml) is installed: cargo cannot install it here.
pinned=$(cd "$(git -C "$(dirname "$(readlink -f "$0")")" rev-parse --show-toplevel)/backend" && rustc --version 2>/dev/null)
[ -n "$pinned" ] && ok "pinned Rust installed ($pinned)" || bad "the Rust of backend/rust-toolchain.toml is missing (provision.sh)"

# The API converts videos with ffmpeg (a build without the WebP encoder fails every upload of a video).
encoders=$(ffmpeg -hide_banner -encoders 2>/dev/null)
[[ $encoders == *libwebp* && $encoders == *libx264* && $encoders == *libopus* ]] && ok "ffmpeg has the encoders the API uses" \
  || bad "ffmpeg is missing or has no libwebp, libx264 or libopus encoder (provision.sh; on a Mac Homebrew's ffmpeg-full first on PATH)"

if linux; then
  # Tauri's Linux build deps (apps/studio).
  pkg-config --exists webkit2gtk-4.1 libsoup-3.0 dbus-1 && ok "Tauri build deps installed" || bad "Tauri build deps missing (provision.sh)"
fi

# Guards.
guards="see docs/agents/environments"
guard_running memguard && ok "memguard running" || bad "memguard not running ($guards)"
guard_running diskguard && ok "diskguard running" || bad "diskguard not running ($guards)"
guard_running keepalive && ok "keepalive running (process-compose, idle extra servers)" || bad "keepalive not running: machine/keepalive.sh --start ($guards)"
if command -v launchctl >/dev/null; then
  [ -e "$HOME/Library/LaunchAgents/app.tokuly.keepalive.plist" ] && note "keepalive starts at login (keepalive.sh --no-login undoes it)" || note "keepalive does not start at login (keepalive.sh --at-login)"
fi

# The shared servers, as process-compose sees them.
if servers_running; then
  for name in infra api web metro; do
    state=$(server_state "$name")
    case "$state" in *" Ready "*) ok "shared $name answers$([ "$name" != web ] || echo " on http://localhost:$P_WEB") (starts again since process-compose began: ${state##* })" ;;
      *) bad "shared $name does not answer: ${state:-process-compose says nothing} (logs/process-compose.log, dev.sh)" ;; esac
  done
else bad "process-compose does not run: keepalive.sh starts it (logs/keepalive-start.log)"; fi

# Where the media servers call the API: one that calls a stranger's port is answered, and nobody hears of it.
curl -s -m 5 -o /dev/null -D - http://127.0.0.1:58081/healthz | grep -qi '^tokuly-api-version:' && ok "what answers on :58081 is Tokuly's API" \
  || bad "what answers on :58081 is not Tokuly's API, or nothing does (dev.sh api)"
for name in mediamtx livekit; do
  port=$(cat "$TOKULY_DEV_HOME/run/$name.api" 2>/dev/null)
  [ "$port" = 58081 ] && ok "the shared $name calls the shared API" \
    || bad "the shared $name calls port ${port:-unknown}, not the shared API's: P_API=58081 in $TOKULY_DEV_HOME/ports.env, then tools/dev/infra.sh restart $name once nobody uses it"
done

# Where every server of ours listens: what `infra.sh` and `dev.sh` start is for this machine alone, but for the ports
# named here. One that was started by an older script still listens where that one said.
#   LiveKit's sound and picture: it has no setting for the TCP port's address, and tells browsers and emulators the
#   machine's own address for the UDP one.   The API's WebTransport: `dev.sh` opens it (TOKULY_RT_WT_LISTEN).
open_on_purpose() { # server, protocol, port
  case "$1 $2 $3" in
    "livekit tcp 7881" | "livekit udp 7882" | "api udp 54433") return 0 ;;
    api-*" udp "*) [ "$3" = $(($(sed -n 's/^port=//p' "$TOKULY_DEV_HOME/run/${1#api-}.server" 2>/dev/null || echo 0) + 2)) ] ;;
    *) return 1 ;;
  esac
}
servers_listen() {
  local file name pid protocol address here wide
  for file in "$TOKULY_DEV_HOME"/run/*.pid "$TOKULY_DEV_HOME/data/postgres/postmaster.pid"; do
    [ -f "$file" ] || continue
    name=${file##*/}; name=${name%.pid}; [ "$name" != postmaster ] || name=postgres
    case "$name" in process-compose | keepalive) continue ;; esac # they start the others, each of which has its own line
    pid=$(head -1 "$file"); alive "$pid" || continue
    [ ! -f "${file%.pid}.start" ] || [ "$(LC_ALL=C ps -o lstart= -p "$pid" | tr -s ' ')" = "$(cat "${file%.pid}.start")" ] || continue
    here="" wide=""
    while read -r protocol address; do
      case "$address" in
        '') continue ;;
        127.* | '[::1]:'* | '[::ffff:127.'* | localhost:*) here="$here $address" ;;
        # The guest's own questions on their way out, each from a port the system picked: android.sh, `boot`.
        *) [[ $name = emulator* && $protocol = udp && ${address##*:} -ge $(first_outgoing_port) ]] && continue
          if open_on_purpose "$name" "$protocol" "${address##*:}"; then here="$here $address ($protocol, open on purpose)"
          else wide="$wide $address ($protocol)"; fi ;;
      esac
    done <<<"$(listens_at "$pid")"
    [ -z "$wide" ] || bad "$name can be reached from outside this machine:$wide; started again it listens where infra.sh or dev.sh says"
    [ -z "$here" ] || [ -n "$wide" ] || ok "$name listens at$here"
  done
}
servers_listen

# Browser tests wait for a machine-wide slot and run with bounded workers (a worktree older than the
# gate has none: rebase it).
repo=$(cd "$(dirname "$0")/../../.." && pwd)
grep -q machine-gate "$repo/apps/web/playwright.config.ts" 2>/dev/null \
  && ok "browser tests take a machine slot and bounded workers (apps/web/e2e/machine-gate.ts)" \
  || bad "playwright.config.ts has no machine gate (apps/web/e2e/machine-gate.ts)"
workers=$(sed -n 's/.*"workers": *\([0-9]*\).*/\1/p' "$TOKULY_DEV_HOME/e2e-gate.json" 2>/dev/null)
[ "${workers:-3}" -le "$(gate_number e2e-workers)" ] && ok "a browser test run takes at most ${workers:-3} workers" \
  || bad "a browser test run takes ${workers:-3} workers, $(gate_number e2e-workers) fit this machine ($TOKULY_DEV_HOME/e2e-gate.json): run setup-build.sh"

# Media work: the models and the video encoder use the NVIDIA card where one answers (under WSL nvidia-smi
# is in a directory that not every shell has on its PATH).
runtime="${TOKULY_DEV_HOME:-$HOME/tokuly-dev}/onnxruntime"
PATH="$PATH:/usr/lib/wsl/lib"
if ! linux; then note "ONNX Runtime is installed on Linux only: uploads are not screened here (tools/dev/infra.sh)"
elif [ ! -e "$runtime/libonnxruntime.so" ]; then bad "no ONNX Runtime, so uploads are not screened: run tools/dev/infra.sh install"
elif ! nvidia-smi -L 2>/dev/null | grep -q '^GPU '; then ok "ONNX Runtime installed; no NVIDIA card answers: models and video encoding on the CPU"
else
  [ -e "$runtime/libonnxruntime_providers_cuda.so" ] && ok "ONNX Runtime with CUDA installed" \
    || bad "an NVIDIA card but ONNX Runtime without CUDA: run tools/dev/infra.sh install"
  for encoder in h264_nvenc av1_nvenc; do # a listed encoder may still not work: encode a few frames
    if ffmpeg -nostdin -v error -f lavfi -i testsrc2=s=640x360:d=0.2 -pix_fmt yuv420p -c:v $encoder -f null - 2>/dev/null; then ok "$encoder encodes on the card"
    elif [ $encoder = av1_nvenc ]; then note "the card does not encode AV1 (libsvtav1 does)"
    else bad "$encoder does not encode: ffmpeg without NVENC, or a card without room"; fi
  done
fi

# WebGL of the browser tests: on the card when it has room, software otherwise (the gate decides per run).
# The render node of WSL (the kernel's `vgem`) has no card behind it.
if [ -e /dev/dri/renderD128 ] && [[ $(readlink -f /sys/class/drm/renderD128) != */vgem/* ]] && command -v nvidia-smi >/dev/null; then
  note "GPU for browser WebGL: $(nvidia-smi --query-gpu=name,memory.free --format=csv,noheader 2>/dev/null | head -1) free (a test run needs 170 MB per worker and 100 more, one run at a time)"
else note "no GPU for browsers: browser tests render WebGL in software"; fi

# The kernel's OOM killer (memguard writes the counters; a rise means the memory budget in linux.md is exceeded).
prom="${TOKULY_DEV_HOME:-$HOME/tokuly-dev}/run/memory.prom"
if [ -f "$prom" ]; then
  if linux; then note "memory: $(awk '/headroom_mb/ {h=$2} /oom_kill_total/ {k=$2} END {printf "%s MB headroom under the limit, oom_kill %s", h, k}' "$prom")"
  else memory_state; note "memory: $MEMORY_SAYS"; fi
  recent=$(awk -F'\t' -v since="$(( $(date +%s) - 3600 ))" '$1 >= since' "${TOKULY_DEV_HOME:-$HOME/tokuly-dev}/logs/oom-counters.tsv" 2>/dev/null | wc -l)
  ! linux || { [ "$recent" -eq 0 ] && ok "the kernel's OOM killer did not run in the last hour" || bad "the kernel's OOM killer ran $recent time(s) in the last hour (logs/oom-counters.tsv, memguard.log)"; }
else bad "memguard does not write run/memory.prom: restart it ($guards)"; fi
# One Metro for everybody (:58085; two for as long as one takes over from the other), and one extra for each emulator.
metros=$(pgrep -f 'expo/bin/cli start' 2>/dev/null | wc -l | tr -d ' ')
metros_most=$(($(emulator_count) + 1)); [ ! -e "${TOKULY_DEV_HOME:-$HOME/tokuly-dev}/run/metro.turn" ] || metros_most=$((metros_most + 1))
[ "${metros:-0}" -le "$metros_most" ] && note "Metro servers running: ${metros:-0} (the shared one, and at most one extra for each emulator)" || bad "${metros} Metro processes, $metros_most at most: one was started past dev.sh metro-here"

# The map: the shared web's /tiles reaches the tile server infra.sh starts (TOKULY_DEV_TILES=1).
curl -fsS -m 10 -o /dev/null http://127.0.0.1:$P_WEB/tiles/world.json 2>/dev/null && ok "the map's tiles answer through the shared web (/tiles/world.json on :$P_WEB)" \
  || bad "no map tiles through the shared web: /tiles/world.json on :$P_WEB (tiles service of tools/dev/infra.sh, started by process-compose)"

# The prepaid API key file: not used any more, but while it is on disk it stays
# private and out of the repo.
key="${TOKULY_DEV_HOME:-$HOME/tokuly-dev}/secrets/anthropic-api-key"
if [ -f "$key" ]; then
  [ "$(mode "$key")" = 600 ] && ok "API key file is private (600)" || bad "API key file mode is $(mode "$key"), expected 600"
  spent=$(awk -F'\t' '{s+=$3} END {printf "%.2f", s+0}' "${TOKULY_DEV_HOME:-$HOME/tokuly-dev}/secrets/api-ledger.tsv" 2>/dev/null)
  note "API credit used: \$${spent:-0} of the \$198 cap"
  if git -C "$(git -C "$(dirname "$(readlink -f "$0")")" rev-parse --show-toplevel)" grep -qF "$(cut -c1-24 "$key")" 2>/dev/null; then bad "the API key appears in the repository"; else ok "API key not in the repository"; fi
fi

# Images in a pull request (pr-images.sh) need a gh that can attach files.
if gh pr comment --help 2>/dev/null | grep -q -- '--attach'; then ok "gh attaches images to pull requests"
else note "gh is $(gh --version 2>/dev/null | awk 'NR == 1 {print $3}'): images in a pull request need 2.99.0 (tools/agent/pr-images.sh)"; fi

# Facts about the machine that briefs and replies rely on.
free_gb=$(disk_free_gb "$(data_volume)")
[ "$free_gb" -ge 40 ] && ok "disk free ${free_gb} GB" || bad "disk free ${free_gb} GB (< 40)"
# KVM: the Android emulator and the Docker VM depend on it.
if ! linux; then
  [ "$(sysctl -n kern.hv_support 2>/dev/null)" = 1 ] && ok "Hypervisor framework usable (Android emulator)" || bad "no Hypervisor framework: the Android emulator cannot run"
elif [ -r /dev/kvm ] && [ -w /dev/kvm ]; then ok "/dev/kvm usable (Android emulator, Docker VM)"
else bad "/dev/kvm missing or not writable: run setup-android.sh; a container needs the device and its group passed in (devices: /dev/kvm, group_add: the host's kvm group)"; fi
maestro="${TOKULY_DEV_HOME:-$HOME/tokuly-dev}/maestro/bin/maestro"; [ -x "$maestro" ] || maestro=$HOME/.maestro/bin/maestro
[ -x "${TOKULY_DEV_HOME:-$HOME/tokuly-dev}/android/emulator/emulator" ] && [ -x "$maestro" ] \
  && ok "Android SDK, emulator and Maestro installed (tools/agent/android.sh)" \
  || bad "Android tooling missing ($TOKULY_DEV_HOME/android, $maestro): run setup-android.sh"
# Emulators shared by all agents: adb and maestro wait for the lock of theirs (machine/emulator-lock).
for program in "${TOKULY_DEV_HOME:-$HOME/tokuly-dev}/android/platform-tools/adb" "$maestro"; do
  cmp -s "$program" "$(dirname "$(readlink -f "$0")")/emulator-lock" && [ -x "$program.real" ] \
    && ok "${program##*/} takes the emulators' locks" || bad "${program##*/} is not wrapped by emulator-lock: run setup-android.sh"
done
while read -r line; do note "$line"; done < <("$(dirname "$(readlink -f "$0")")/../android.sh" status 2>/dev/null | grep '^emulator')
linux && note "virtualisation: $(systemd-detect-virt 2>/dev/null || echo unknown)"
exit $fail
