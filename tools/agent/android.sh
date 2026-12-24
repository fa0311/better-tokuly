#!/usr/bin/env bash
# The local Android emulator, on Linux (needs /dev/kvm) and on macOS (the
# Hypervisor framework). Same device as CI: API 34, google_apis, Pixel 6, headless; x86_64, or
# arm64-v8a on an ARM processor.
#   android.sh start | stop | status | env | locale <ja-JP|en-US> | shot <file.png>
#                               (`shot` with a bare name saves into the checkout's scratch.sh folder and prints where)
#   android.sh use <command…>   run a command (an APK install, a Maestro run) holding the emulator alone;
#                               others wait for it. Starts the emulator if it is stopped (keepalive.sh
#                               stops it after 20 minutes without anyone holding the lock). adb installs,
#                               `adb shell pm`, `adb emu kill` and `maestro test` outside `use` take the
#                               same lock on their own (machine/emulator-lock, put in place by
#                               setup-android.sh).
#   android.sh small <command…> the same on a small phone (AVD `tokuly-small`: 320x640 mdpi, the
#                               smallest screen the app is laid out for): the Pixel 6 makes way for it
#                               while the command runs and comes back after. The app and its data stay
#                               with each AVD, so install the APK inside the command.
#   android.sh fold <command…>  the same on a foldable (AVD `tokuly-fold`, the 7.6" Fold profile), unfolded at
#                               boot; `adb emu fold` / `adb emu unfold` change its posture.
# `eval "$(android.sh env)"` puts adb, emulator and maestro on PATH, and names the emulator to adb
# (ANDROID_SERIAL): a phone plugged into the machine is never installed to by accident.
# Everything lives in the home volume (~/tokuly-dev/android and, when setup-android.sh put them there,
# ~/tokuly-dev/maestro and ~/tokuly-dev/gradle; else ~/.maestro and ~/.gradle), so it survives a
# container recreate; only one emulator runs at a time (port 5554), shared by everyone.
set -euo pipefail
D=${TOKULY_DEV_HOME:-$HOME/tokuly-dev}
A=$D/android
M=$D/maestro; [ -x "$M/bin/maestro" ] || M=$HOME/.maestro
G=$D/gradle; [ -d "$G" ] || G=$HOME/.gradle
export ANDROID_SERIAL=emulator-5554 GRADLE_USER_HOME=$G
export ANDROID_HOME=$A ANDROID_SDK_ROOT=$A ANDROID_AVD_HOME=$A/avd JAVA_HOME=${TOKULY_DEV_HOME:-$HOME/tokuly-dev}/jdk/current
PATH=$JAVA_HOME/bin:$A/platform-tools:$A/emulator:$M/bin:$PATH
PID=${TOKULY_DEV_HOME:-$HOME/tokuly-dev}/run/emulator.pid
LOG=${TOKULY_DEV_HOME:-$HOME/tokuly-dev}/logs/emulator.log
running() { [ -f "$PID" ] && kill -0 "$(cat "$PID")" 2>/dev/null; }
# The emulator's lock, which installs and Maestro runs outside `use` take too (adb and maestro
# are wrapped: machine/emulator-lock). Held already inside `use`: a nested call goes on. A
# `use` says so (TOKULY_EMULATOR_LOCK=held); an older android.sh handed down its locked
# descriptor of the lock file instead.
LOCK=${TOKULY_DEV_HOME:-$HOME/tokuly-dev}/run/emulator.lock
hold() {
  local fd
  for fd in "/proc/$$/fd"/*; do # none on macOS, where only the variable tells
    [ -e "$fd" ] && [ "$(readlink -f "$fd" 2>/dev/null)" = "$(readlink -f "$LOCK")" ] && export TOKULY_EMULATOR_LOCK=held
  done
  [ "${TOKULY_EMULATOR_LOCK:-}" = held ] && return
  mkdir -p "${LOCK%/*}"
  # Opened without truncating: a waiter must not wipe the holder's line.
  exec 9<>"$LOCK"
  flock -n 9 || { echo "emulator in use by another agent; waiting…" >&2; flock 9; }
  export TOKULY_EMULATOR_LOCK=held
  printf 'pid=%s since=%s worktree=%s command=%s\n' "$$" "$(date '+%F %T')" \
    "$(git rev-parse --show-toplevel 2>/dev/null || pwd)" "android.sh $*" >"$LOCK"
}
# Who holds the lock now, or who held it last.
holder() {
  [ -s "$LOCK" ] || { echo "lock: free"; return; }
  if (exec 8<"$LOCK"; flock -n 8); then echo "lock: free (last: $(cat "$LOCK"))"; else echo "lock: held by $(cat "$LOCK")"; fi
}
# A cold boot on a busy machine can leave System UI "not responding", and its dialog covers
# every flow: wait for the boot to settle, then restart a System UI that hangs.
settle() {
  sleep 30
  if adb shell dumpsys window | grep -q 'mCurrentFocus=.*Not Responding'; then
    adb root >/dev/null 2>&1; sleep 2
    adb shell pkill -f com.android.systemui || true; sleep 20
  fi
}
# Whether the processor runs the guest itself: KVM, or macOS's Hypervisor framework.
accelerated() { [ -w /dev/kvm ] || [ "$(sysctl -n kern.hv_support 2>/dev/null)" = 1 ]; }
# Whether an adb server listens on its port, asked of the system and not of the port (see below).
adb_server() {
  if command -v ss >/dev/null; then [ -n "$(ss -Hltn 'sport = :5037')" ]; else lsof -nP -iTCP:5037 -sTCP:LISTEN >/dev/null 2>&1; fi
}
boot() { # <avd>
  accelerated || { echo "no /dev/kvm (Linux) or Hypervisor framework (macOS): the emulator would be far too slow" >&2; exit 1; }
  # The log of the emulator before stays (how it ended), and the one before that.
  [ -f "$LOG.1" ] && mv -f "$LOG.1" "$LOG.2"
  [ -f "$LOG" ] && mv -f "$LOG" "$LOG.1"
  # `host` renders on the machine: Vulkan on the card, GLES through the host's Mesa (llvmpipe, there is no
  # display for the card's GL): idle 0.1 cores instead of 0.5, a scrolling Settings 40% quicker.
  # TOKULY_EMULATOR_GPU=swiftshader_indirect is the software mode (CI's), also where there is no GPU: a
  # render node of the kernel's `vgem` (WSL has one) has no card behind it, and `host` hangs on it.
  local node=/dev/dri/renderD128 gpu=swiftshader_indirect
  if [ -r "$node" ] && [ -w "$node" ] && [[ $(readlink -f "/sys/class/drm/${node##*/}") != */vgem/* ]]; then gpu=host; fi
  [ "$(uname -s)" = Darwin ] && gpu=host # the Mac's own GPU
  gpu=${TOKULY_EMULATOR_GPU:-$gpu}
  # Both outlive the agent that starts them (the adb server holds everyone's `adb reverse`). The server is
  # run as itself: a client that has to start one first asks a port nobody listens on, and where WSL
  # shares the loopback with Windows ("mirrored" networking) that is not refused but hangs for minutes.
  local detached; detached=$(dirname "$(readlink -f "$0")")/../dev/detached
  if ! adb_server; then
    "$detached" adb nodaemon server >"${LOG%/*}/adb.log" 2>&1 9>&- &
    for _ in $(seq 50); do adb_server && break; sleep 0.2; done
  fi
  # An emulator this script did not start (someone's own) is not ours to use. adb takes a moment to
  # forget the one `halt` stopped.
  local i=0
  while [ "$(adb get-state 2>/dev/null)" = device ]; do
    [ $((i += 1)) -le 10 ] || { echo "an emulator this script did not start already runs on port 5554: stop it first" >&2; exit 1; }
    sleep 1
  done
  "$detached" emulator -avd "$1" -port 5554 -no-window -no-audio -no-boot-anim -gpu "$gpu" \
    -camera-front emulated -camera-back emulated -no-snapshot-save >"$LOG" 2>&1 9>&- &
  echo $! >"$PID"
  adb wait-for-device
  for _ in $(seq 1 100); do
    [ "$(adb shell getprop sys.boot_completed 2>/dev/null | tr -d '\r')" = 1 ] && { settle; echo "emulator ready ($1)"; return; }
    sleep 3
  done
  echo "emulator did not finish booting; see $LOG" >&2; exit 1
}
halt() {
  if running; then
    adb emu kill >/dev/null 2>&1 || kill "$(cat "$PID")"
    while kill -0 "$(cat "$PID")" 2>/dev/null; do sleep 1; done
  fi
  rm -f "$PID"
}
# Maestro's `addMedia` copies a fixture into shared storage on every run and never takes it back;
# with about 32 copies of one name, MediaProvider cannot make up another and `addMedia` fails.
# The copies (and their rows in MediaStore) go before each command run under `use`.
clean_media() {
  running || return 0
  adb shell "rm -f /sdcard/Pictures/story*.jpg /sdcard/Movies/short*.mp4 /sdcard/DCIM/story*.jpg /sdcard/DCIM/short*.mp4; \
    content delete --uri content://media/external/file \
      --where \"_display_name LIKE 'story%.jpg' OR _display_name LIKE 'short%.mp4'\"" >/dev/null 2>&1 || true
}
case "${1:-status}" in
  env)
    printf 'export ANDROID_HOME=%s ANDROID_SDK_ROOT=%s ANDROID_AVD_HOME=%s/avd JAVA_HOME=%s\n' "$A" "$A" "$A" "$JAVA_HOME"
    printf 'export ANDROID_SERIAL=%s GRADLE_USER_HOME=%s\n' "$ANDROID_SERIAL" "$G"
    printf 'export PATH=%s/bin:%s/platform-tools:%s/emulator:%s/bin:$PATH\n' "$JAVA_HOME" "$A" "$A" "$M" ;;
  start)
    if running; then echo "emulator already running (pid $(cat "$PID"))"; exit 0; fi
    boot tokuly ;;
  stop)
    hold stop; halt; echo stopped ;;
  status)
    if running; then echo "running (pid $(cat "$PID"))"; adb devices | tail -n +2; else echo "stopped"; fi
    holder ;;
  locale)
    # en-US (default, same as CI) for Maestro flows: with ja-JP, Gboard turns typed handles into kana.
    # For Japanese screenshots: sign in under en-US, then `locale ja-JP`; the app keeps its session.
    hold locale "${2:-}"
    adb root >/dev/null 2>&1; sleep 2
    adb shell "setprop persist.sys.locale ${2:?ja-JP|en-US}; setprop ctl.restart zygote"
    sleep 20; adb wait-for-device
    for _ in $(seq 1 60); do [ "$(adb shell getprop sys.boot_completed | tr -d '\r')" = 1 ] && break; sleep 3; done
    echo "locale $(adb shell getprop persist.sys.locale | tr -d '\r')" ;;
  use)
    shift; [ $# -gt 0 ] || { echo "usage: android.sh use <command…>" >&2; exit 2; }
    hold use "$@"
    # Started on demand: the emulator is stopped when nobody has held its lock for a while
    # (machine/keepalive.sh), as it takes a core and more while it idles.
    running || boot tokuly
    clean_media
    "$@" ;;
  small|fold)
    avd=tokuly-$1; shift; [ $# -gt 0 ] || { echo "usage: android.sh small|fold <command…>" >&2; exit 2; }
    [ -d "$A/avd/$avd.avd" ] || { echo "no AVD $avd: run tools/agent/machine/setup-android.sh" >&2; exit 1; }
    hold "${avd#tokuly-}" "$@"
    was_running=false; running && was_running=true
    trap 'halt; if $was_running; then boot tokuly; fi' EXIT
    halt; boot "$avd"
    clean_media
    "$@" ;;
  shot)
    file=${2:?file.png}
    # A bare name goes to the checkout's own folder, never where another agent has the same one.
    case "$file" in */*) ;; *) file=$("$(dirname "$(readlink -f "$0")")/scratch.sh")/$file ;; esac
    adb exec-out screencap -p >"$file"; echo "$file" ;;
  *) echo "usage: android.sh start|stop|status|env|locale <tag>|shot <file>|use <command…>|small|fold <command…>" >&2; exit 2 ;;
esac
