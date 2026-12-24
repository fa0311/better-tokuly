#!/usr/bin/env bash
# Installs what tools/agent/android.sh needs into $TOKULY_DEV_HOME (survives container recreates), on
# Linux x86-64 and on macOS with Apple silicon: a JDK 17, the Android SDK with the emulator and the
# CI's system image (API 34, google_apis; x86_64, or arm64-v8a on the Mac),
# the AVDs `tokuly` (Pixel 6; and `tokuly-2`, … where the machine runs several emulators), `tokuly-small` (320x640 mdpi, for `android.sh small`), `tokuly-fold`
# (the 7.6" Fold profile, for `android.sh fold`) and Maestro. Needs /dev/kvm on Linux to be useful.
# Maestro and Gradle's home (its caches and the settings below) go to $TOKULY_DEV_HOME/maestro and
# /gradle, so that the settings hold for Tokuly's builds only; a machine set up when they were in
# ~/.maestro and ~/.gradle keeps them there. `android.sh env` names the ones in use.
: "${TOKULY_DEV_HOME:=$HOME/tokuly-dev}"
set -euo pipefail
D=${TOKULY_DEV_HOME:-$HOME/tokuly-dev}
case "$(uname -s)-$(uname -m)" in
  Linux-x86_64) jdk=linux/x64 tools=linux abi=x86_64 ;;
  Darwin-arm64) jdk=mac/aarch64 tools=mac abi=arm64-v8a ;;
  *) echo "setup-android.sh: runs on Linux x86-64 and macOS on Apple silicon, not $(uname -s) $(uname -m)" >&2; exit 1 ;;
esac
image="system-images;android-34;google_apis;$abi"
M=$HOME/.maestro; [ -x "$M/bin/maestro" ] || M=$D/maestro
G=$HOME/.gradle; [ -f "$G/init.d/one-android-build.gradle" ] || G=$D/gradle
# /dev/kvm (the emulator) and a card's render node (`-gpu host`) belong to this user where udev manages
# the devices: a rule, because joining their groups reaches only what is started after the next login (not
# an agent or its server that runs already), and a permission set by hand goes with the next `udevadm trigger`.
# A container gets its devices from outside, with a group the user is in.
rules='' nodes=()
for dev in /dev/kvm /dev/dri/renderD128; do
  [ -e "$dev" ] || continue
  case "$(readlink -f "/sys/class/drm/${dev##*/}")" in */vgem/*) continue ;; esac # no card behind it (WSL)
  { [ -r "$dev" ] && [ -w "$dev" ]; } && ! grep -qs "KERNEL==\"${dev##*/}\"" /etc/udev/rules.d/70-tokuly.rules && continue
  rules+="KERNEL==\"${dev##*/}\", OWNER=\"$(id -un)\""$'\n'; nodes+=("$dev")
done
if [ -n "$rules" ]; then
  if [ -d /run/udev ] && command -v udevadm >/dev/null; then
    printf '%s' "$rules" | sudo tee /etc/udev/rules.d/70-tokuly.rules >/dev/null
    sudo udevadm control --reload && sudo udevadm trigger --settle "${nodes[@]}"
  fi
  for dev in "${nodes[@]}"; do { [ -r "$dev" ] && [ -w "$dev" ]; } || echo "$(id -un) cannot use $dev" >&2; done
fi
mkdir -p "$D/jdk" "$D/android/cmdline-tools" "$D/android/avd"
if [ ! -x "$D/jdk/current/bin/javac" ]; then
  curl -fsSL -o "$D/jdk/jdk.tgz" "https://api.adoptium.net/v3/binary/latest/17/ga/$jdk/jdk/hotspot/normal/eclipse"
  tar xzf "$D/jdk/jdk.tgz" -C "$D/jdk" && rm "$D/jdk/jdk.tgz"
  java=$(ls -d "$D"/jdk/jdk-17* | head -1)
  [ -d "$java/Contents/Home" ] && java=$java/Contents/Home # a macOS bundle
  ln -sfn "$java" "$D/jdk/current"
fi
export JAVA_HOME=$D/jdk/current ANDROID_HOME=$D/android ANDROID_AVD_HOME=$D/android/avd
# Maestro's installer looks for `java` on PATH.
export PATH=$JAVA_HOME/bin:$PATH
if [ ! -x "$ANDROID_HOME/cmdline-tools/latest/bin/sdkmanager" ]; then
  tmp=$(mktemp -d)
  curl -fsSL -o "$tmp/clt.zip" "https://dl.google.com/android/repository/commandlinetools-$tools-11076708_latest.zip"
  unzip -q "$tmp/clt.zip" -d "$tmp" && mv "$tmp/cmdline-tools" "$ANDROID_HOME/cmdline-tools/latest" && rm -rf "$tmp"
fi
sm=$ANDROID_HOME/cmdline-tools/latest/bin/sdkmanager
yes | "$sm" --licenses >/dev/null || true
"$sm" --install platform-tools emulator "$image" >/dev/null
# The NDK and the CMakes the app's build uses, so that their ninja is capped below before the first
# build (Gradle would install them in the middle of it): React Native's pins, and the CMake the
# Android Gradle plugin takes for modules that name none. Known once the checkout's packages are installed.
rn=$(cd "$(dirname "$(readlink -f "$0")")/../../../apps/mobile" && node -p 'require("path").dirname(require.resolve("react-native/package.json"))' 2>/dev/null) || rn=
if [ -n "$rn" ]; then
  ndk=$(sed -n 's/^ndkVersion = "\(.*\)"/\1/p' "$rn/gradle/libs.versions.toml")
  cmake=$(sed -n 's/^val cmakeVersion = .*?: "\(.*\)"/\1/p' "$rn/ReactAndroid/build.gradle.kts")
  "$sm" --install "ndk;$ndk" "cmake;$cmake" "cmake;3.22.1" >/dev/null
else echo "the app's packages are not installed: run pnpm install and this script again before the first Android build" >&2; fi
# An AVD that exists keeps its data (and may be running); delete $D/android/avd/<name>.* to make it anew.
new_avd() { # name [device options]
  local name=$1; shift
  [ -d "$ANDROID_AVD_HOME/$name.avd" ] && return 1
  echo no | "$ANDROID_HOME/cmdline-tools/latest/bin/avdmanager" create avd -n "$name" \
    -k "$image" "$@" >/dev/null
}
# How many emulators the machine runs at most, from its cores and memory (a container's limit where it
# has one); a number that is there stays (write another one into the file and run this again).
# shellcheck source=tools/agent/machine/emulators.sh
. "$(dirname "$(readlink -f "$0")")/emulators.sh"
if [ ! -s "$D/emulators" ]; then
  if [ "$(uname -s)" = Darwin ]; then cores=$(sysctl -n hw.ncpu) bytes=$(sysctl -n hw.memsize)
  else
    cores=$(nproc) bytes=$(awk '/^MemTotal/ {printf "%d", $2 * 1024}' /proc/meminfo)
    limit=$(cat /sys/fs/cgroup/memory.max 2>/dev/null) || limit=max
    [ "$limit" = max ] || [ "$limit" -ge "$bytes" ] || bytes=$limit
  fi
  emulators_that_fit "$cores" $((bytes / 1073741824)) "$(uname -s)" >"$D/emulators"
fi
unset TOKULY_EMULATORS
echo "at most $(emulator_count) Android emulator(s) at once ($D/emulators)"
for n in $(seq "$(emulator_count)"); do new_avd "$(emulator_avd "$n")" -d pixel_6 || true; done
new_avd tokuly-fold -d "7.6in Foldable" || true
if new_avd tokuly-small; then
  c=$ANDROID_AVD_HOME/tokuly-small.avd/config.ini
  { grep -vE '^hw\.(lcd\.width|lcd\.height|lcd\.density|ramSize)=' "$c"
    printf 'hw.lcd.width=320\nhw.lcd.height=640\nhw.lcd.density=160\nhw.ramSize=1536M\n'; } >"$c.new"
  mv "$c.new" "$c"
fi
# Its installer writes a PATH line into the shell's start-up files: into a throw-away home's here.
if [ ! -x "$M/bin/maestro" ]; then
  tmp=$(mktemp -d)
  curl -fsSL https://get.maestro.mobile.dev | HOME=$tmp ZDOTDIR=$tmp MAESTRO_DIR=$M bash
  rm -rf "$tmp"
fi
# Agents share the emulators: adb and maestro are wrapped so that installs and Maestro runs wait
# for the lock of theirs wherever they are called from (an APK installed over another agent's run during
# its screenshots). The real programs stay next to them as `<name>.real`; rerun after an
# SDK or Maestro update replaced one.
for program in "$ANDROID_HOME/platform-tools/adb" "$M/bin/maestro"; do
  # A real program there (a first run, or an update put a new one in place) becomes `.real`;
  # a wrapper (of this version or an older one) never does. Then the current wrapper goes in.
  if [ -e "$program" ] && ! grep -q TOKULY_EMULATOR_LOCK "$program"; then mv -f "$program" "$program.real"; fi
  # Renamed into place: a wrapper that waits for the lock still reads the old file.
  cmp -s "$program" "$(dirname "$0")/emulator-lock" || { install -m 755 "$(dirname "$0")/emulator-lock" "$program.new" && mv -f "$program.new" "$program"; }
done
echo "ready: $(dirname "$0")/../android.sh use <command…>"

# Local Android builds share the cores with every agent's Rust build: one ABI (the emulator's) and
# four Gradle workers. Unbounded, one release build ran 36 clang++ at once and the machine hung.
mkdir -p "$G/init.d"
for kv in "reactNativeArchitectures=$abi" "org.gradle.workers.max=4" "org.gradle.jvmargs=-Xmx3g -XX:MaxMetaspaceSize=768m"; do
  grep -q "^${kv%%=*}=" "$G/gradle.properties" 2>/dev/null || echo "$kv" >> "$G/gradle.properties"
done
# Two Android builds at once (36 clang++ through ninja, whatever Gradle's worker cap) took the load
# past 170 with swap full: every Gradle build takes a machine-wide lock first.
cp "$(dirname "$0")/one-android-build.gradle" "$G/init.d/"
# Gradle's worker cap does not reach native code: ninja starts cores + 2 compilers per build. The
# SDK's ninja (one per CMake version Gradle installed) is wrapped to run at most 6 (rerun after a
# new CMake version appears).
for n in "$ANDROID_HOME"/cmake/*/bin/ninja; do
  [ -f "$n" ] || continue
  grep -q NINJA_JOBS "$n" || mv "$n" "$n.real"
  printf '#!/bin/sh\nexec "$0.real" -j "${NINJA_JOBS:-6}" "$@"\n' >"$n" && chmod +x "$n"
done
