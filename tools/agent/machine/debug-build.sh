#!/usr/bin/env bash
# The app's debug build that every emulator gets (`android.sh use` installs the newest): made from origin/main in a
# worktree of its own ($TOKULY_DEV_HOME/wt/debug-apk) and left as $TOKULY_DEV_HOME/android/builds/tokuly-debug-<commit>.apk,
# in the place of the one before. Needed when a native module, a patch of one, app.config.ts or the Expo SDK changed;
# a change of JavaScript alone needs none: Metro serves it.
#   tools/agent/machine/debug-build.sh [--force]     starts it and returns; --force: also when there is one of this commit
#   tools/agent/machine/debug-build.sh --wait        waits until none is going, says how the last one ended, and exits so
# It runs outside the agent that asked for it: with its waits for memory and for other builds it takes longer than an
# agent's command may. A --wait that is cut short stops nothing: ask again. The result is the last line of
# $TOKULY_DEV_HOME/logs/debug-build.log: "debug-build: <the APK>" or "debug-build: FAILED …".
# One at a time, from the checkout to the finished APK: a second one waits, and then builds what main is by then, or
# finds it built. Nobody builds in that worktree in another way: it would change under a build that runs. Gradle has a
# lock besides, for the builds of all worktrees (one-android-build.gradle).
# Its apps/mobile/android keeps Gradle's output, which the next build uses again (from nothing it takes 8 minutes).
set -euo pipefail
case "${1:-}" in
  '' | --force | --wait | --build) ;;
  *) sed -n '2,/^set -euo/p' "$0" | sed '$d; s/^# \{0,1\}//'; [ "$1" = --help ] || [ "$1" = -h ]; exit ;;
esac
here=$(dirname "$(readlink -f "$0")")
repo=$(git -C "$here" rev-parse --show-toplevel)
home=${TOKULY_DEV_HOME:-$HOME/tokuly-dev}
run=$home/run builds=$home/android/builds wt=$home/wt/debug-apk
log=$home/logs/debug-build.log going=$run/debug-build.going
mkdir -p "$run" "$home/wt" "$home/logs" "$builds"
newest() { git -C "$repo" fetch -q origin main; sha=$(git -C "$repo" rev-parse origin/main); apk=$builds/tokuly-debug-${sha:0:8}.apk; }

case "${1:-}" in
  --wait)
    flock "$going" true
    tail -n 1 "$log"
    case "$(tail -n 1 "$log")" in *FAILED*) exit 1 ;; *) exit ;; esac ;;
  '' | --force)
    newest
    if [ -e "$apk" ] && [ -z "${1:-}" ]; then echo "debug-build: $apk is there"; exit; fi
    # shellcheck source=tools/agent/machine/own-start.sh
    . "$here/own-start.sh"
    pid=$(start_outside debug-build "$run/debug-build.out" "$here/debug-build.sh" --build "$@") || {
      "$here/../../dev/detached" "$here/debug-build.sh" --build "$@" >"$run/debug-build.out" 2>&1 </dev/null & pid=$!
    }
    # Until a --wait would wait for it.
    for _ in $(seq 50); do kill -0 "$pid" 2>/dev/null && flock -n "$going" true || break; sleep 0.1; done
    echo "debug-build: ${sha:0:8} is being built. How it ends: $0 --wait, or the last line of $log"
    exit ;;
esac
shift

exec 7<>"$going"; flock -s 7
exec 8<>"$run/debug-build.lock"; flock 8
exec >"$log" 2>&1
trap 'echo "debug-build: FAILED, exit $?"' EXIT

# Without the locks' descriptors: Gradle's daemon outlives the build and would keep them.
build() (
  exec 7>&- 8>&-
  newest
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
trap - EXIT
