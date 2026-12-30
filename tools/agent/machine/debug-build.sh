#!/usr/bin/env bash
# The app's debug build that every emulator gets (`android.sh use` installs the newest): made from origin/main in a
# worktree of its own ($TOKULY_DEV_HOME/wt/debug-apk) and left as $TOKULY_DEV_HOME/android/builds/tokuly-debug-<commit>.apk,
# in the place of the one before. Needed when a native module, a patch of one, app.config.ts or the Expo SDK changed;
# a change of JavaScript alone needs none: Metro serves it.
#   tools/agent/machine/debug-build.sh [--force]     --force: also when there is one of this commit
# One at a time, from the checkout to the finished APK: a second one waits, and then builds what main is by then, or
# finds it built. Nobody builds in that worktree in another way: it would change under a build that runs. Gradle has a
# lock besides, for the builds of all worktrees (one-android-build.gradle).
# Its apps/mobile/android keeps Gradle's output, which the next build uses again (from nothing it takes 8 minutes).
set -euo pipefail
case "${1:-}" in
  '' | --force) ;;
  *) sed -n '2,/^set -euo/p' "$0" | sed '$d; s/^# \{0,1\}//'; [ "$1" = --help ] || [ "$1" = -h ]; exit ;;
esac
here=$(dirname "$(readlink -f "$0")")
repo=$(git -C "$here" rev-parse --show-toplevel)
home=${TOKULY_DEV_HOME:-$HOME/tokuly-dev}
run=$home/run builds=$home/android/builds wt=$home/wt/debug-apk
mkdir -p "$run" "$home/wt" "$builds"

exec 8<>"$run/debug-build.lock"
flock -n 8 || { echo "debug-build: waiting for the one that runs ($(cat "$run/debug-build.holder" 2>/dev/null))" >&2; flock 8; }
echo "pid=$$ since=$(date '+%F %T') worktree=$(git rev-parse --show-toplevel 2>/dev/null || pwd)" >"$run/debug-build.holder"
trap 'rm -f "$run/debug-build.holder"' EXIT

# Without the lock's descriptor: Gradle's daemon outlives the build and would keep it.
build() (
  exec 8>&-
  git -C "$repo" fetch -q origin main
  sha=$(git -C "$repo" rev-parse origin/main)
  apk=$builds/tokuly-debug-${sha:0:8}.apk
  if [ -e "$apk" ] && [ "${1:-}" != --force ]; then echo "debug-build: $apk is there"; exit; fi
  if [ -e "$wt/.git" ]; then git -C "$wt" checkout -q --detach -f "$sha"; else git -C "$repo" worktree add -q -f --detach "$wt" "$sha"; fi
  cd "$wt"
  pnpm install --frozen-lockfile
  pnpm --filter @tokuly/api run generate
  cd apps/mobile
  eval "$("$here/../android.sh" env)"
  # Metro puts its own address into the bundle: the same build serves another port of the web too.
  export EXPO_PUBLIC_TOKULY_URL=http://localhost:53000
  pnpm exec expo prebuild --platform android --no-install
  case "$(uname -m)" in arm64 | aarch64) abi=arm64-v8a ;; *) abi=x86_64 ;; esac
  (cd android && ./gradlew assembleDebug -PreactNativeArchitectures=$abi)
  # Whole at once: a `use` may install it this moment.
  cp android/app/build/outputs/apk/debug/app-debug.apk "$builds/.new.apk"
  mv -f "$builds/.new.apk" "$apk"
  find "$builds" -maxdepth 1 -name 'tokuly-debug-*.apk' ! -name "${apk##*/}" -delete
  echo "debug-build: $apk"
)
build "$@"
