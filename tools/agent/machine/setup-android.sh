#!/usr/bin/env bash
# Installs what tools/agent/android.sh needs into $TOKULY_DEV_HOME (survives container recreates):
# a JDK 17, the Android SDK with the emulator and the CI's system image (API 34, google_apis, x86_64),
# the AVDs `tokuly` (Pixel 6), `tokuly-small` (320x640 mdpi, for `android.sh small`), `tokuly-fold`
# (the 7.6" Fold profile, for `android.sh fold`) and Maestro. Needs /dev/kvm to be useful.
: "${TOKULY_DEV_HOME:=$HOME/tokuly-dev}"
set -euo pipefail
D=${TOKULY_DEV_HOME:-$HOME/tokuly-dev}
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
  curl -fsSL -o "$D/jdk/jdk.tgz" "https://api.adoptium.net/v3/binary/latest/17/ga/linux/x64/jdk/hotspot/normal/eclipse"
  tar xzf "$D/jdk/jdk.tgz" -C "$D/jdk" && rm "$D/jdk/jdk.tgz"
  ln -sfn "$(ls -d "$D"/jdk/jdk-17* | head -1)" "$D/jdk/current"
fi
export JAVA_HOME=$D/jdk/current ANDROID_HOME=$D/android ANDROID_AVD_HOME=$D/android/avd
# Maestro's installer looks for `java` on PATH.
export PATH=$JAVA_HOME/bin:$PATH
if [ ! -x "$ANDROID_HOME/cmdline-tools/latest/bin/sdkmanager" ]; then
  curl -fsSL -o /tmp/clt.zip https://dl.google.com/android/repository/commandlinetools-linux-11076708_latest.zip
  unzip -q /tmp/clt.zip -d /tmp/clt && mv /tmp/clt/cmdline-tools "$ANDROID_HOME/cmdline-tools/latest" && rm -rf /tmp/clt /tmp/clt.zip
fi
sm=$ANDROID_HOME/cmdline-tools/latest/bin/sdkmanager
yes | "$sm" --licenses >/dev/null || true
"$sm" --install platform-tools emulator "system-images;android-34;google_apis;x86_64" >/dev/null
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
    -k "system-images;android-34;google_apis;x86_64" "$@" >/dev/null
}
new_avd tokuly -d pixel_6 || true
new_avd tokuly-fold -d "7.6in Foldable" || true
if new_avd tokuly-small; then
  c=$ANDROID_AVD_HOME/tokuly-small.avd/config.ini
  sed -i '/^hw\.\(lcd\.width\|lcd\.height\|lcd\.density\|ramSize\)=/d' "$c"
  printf 'hw.lcd.width=320\nhw.lcd.height=640\nhw.lcd.density=160\nhw.ramSize=1536M\n' >>"$c"
fi
[ -x "$HOME/.maestro/bin/maestro" ] || curl -fsSL https://get.maestro.mobile.dev | bash
# Agents share one emulator: adb and maestro are wrapped so that installs and Maestro runs wait
# for its lock wherever they are called from (an APK installed over another agent's run during
# its screenshots). The real programs stay next to them as `<name>.real`; rerun after an
# SDK or Maestro update replaced one.
for program in "$ANDROID_HOME/platform-tools/adb" "$HOME/.maestro/bin/maestro"; do
  # A real program there (a first run, or an update put a new one in place) becomes `.real`;
  # a wrapper (of this version or an older one) never does. Then the current wrapper goes in.
  if [ -e "$program" ] && ! grep -q TOKULY_EMULATOR_LOCK "$program"; then mv -f "$program" "$program.real"; fi
  cmp -s "$program" "$(dirname "$0")/emulator-lock" || { cp "$(dirname "$0")/emulator-lock" "$program" && chmod +x "$program"; }
done
echo "ready: $(dirname "$0")/../android.sh start"

# Local Android builds share 16 cores with every agent's Rust build: one ABI (the emulator's) and
# four Gradle workers. Unbounded, one release build ran 36 clang++ at once and the machine hung.
mkdir -p "$HOME/.gradle"
for kv in "reactNativeArchitectures=x86_64" "org.gradle.workers.max=4" "org.gradle.jvmargs=-Xmx3g -XX:MaxMetaspaceSize=768m"; do
  grep -q "^${kv%%=*}=" "$HOME/.gradle/gradle.properties" 2>/dev/null || echo "$kv" >> "$HOME/.gradle/gradle.properties"
done
# Two Android builds at once (36 clang++ through ninja, whatever Gradle's worker cap) took the load
# past 170 with swap full: every Gradle build takes a machine-wide lock first.
mkdir -p "$HOME/.gradle/init.d"
cp "$(dirname "$0")/one-android-build.gradle" "$HOME/.gradle/init.d/"
# Gradle's worker cap does not reach native code: ninja starts cores + 2 compilers per build. The
# SDK's ninja (one per CMake version Gradle installed) is wrapped to run at most 6 (rerun after a
# new CMake version appears).
for n in "$ANDROID_HOME"/cmake/*/bin/ninja; do
  [ -f "$n" ] || continue
  if file "$n" | grep -q ELF; then mv "$n" "$n.real"; fi
  printf '#!/bin/sh\nexec "$0.real" -j "${NINJA_JOBS:-6}" "$@"\n' >"$n" && chmod +x "$n"
done
