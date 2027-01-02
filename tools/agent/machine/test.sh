#!/usr/bin/env bash
# Tests the guards and the gates of this directory, on Linux and macOS, in about half a minute:
#   tools/agent/machine/test.sh
# Everything happens in a home of its own, and the guards see only the processes the test made (`ps` and
# `pgrep` stand-ins on PATH): nothing that runs on the machine is counted, waited for or stopped.
set -u
here=$(cd "$(dirname "$0")" && pwd)
T=$(mktemp -d); T=$(cd "$T" && pwd -P)
export TOKULY_DEV_HOME=$T/home HOME=$T/user TMPDIR=$T/tmp
unset CARGO_TARGET_DIR XDG_CONFIG_HOME RUSTC_GATE_BYPASS TSC_GATE_BYPASS DISKGUARD_THRESHOLD_GB DISKGUARD_TARGETS_MAX_GB
D=$TOKULY_DEV_HOME
mkdir -p "$TMPDIR" "$D"/{run/rustc-slots/heavy,run/rustc-slots/normal,run/tsc-slots,libexec,target} "$HOME" "$T/bin" "$T/count"
cp "$here/machine.sh" "$D/libexec/"
made=()
clean_up() { local pid; for pid in ${made[@]+"${made[@]}"}; do kill_tree "$pid"; done; rm -rf "$T"; }
trap clean_up EXIT
. "$here/machine.sh"
. "$here/emulators.sh"
failed=0
is() { # what, got, wanted
  if [ "$2" = "$3" ]; then echo "ok    $1"; else echo "FAIL  $1: got '$2', wanted '$3'"; failed=1; fi
}
within() { # seconds, command…: until it succeeds
  local end=$((SECONDS + $1)); shift
  until "$@"; do [ "$SECONDS" -lt "$end" ] || return 1; sleep 0.2; done
}

# --- machine.sh
is "memory, load, cores, disk are numbers" \
  "$(printf '%s ' "$(mem_available_mb)" "$(cores)" "$(machine_gb)" "$(disk_free_gb "$T")" "$(dir_gb "$here")" "$(mtime "$0")" | grep -cE '^([0-9]+ ){6}$')" 1
is "the load is one" "$(load_now | grep -cE '^[0-9]+\.[0-9]+$')" 1
is "this process is in the table, by its age and name" "$(processes | awk -v p=$$ '$1 == p && $4 < 600 && $5 == "bash"' | wc -l | tr -d ' ')" 1
sleep 300 & made+=($!); pid=$!; disown
echo "$pid" >"$D/run/web-x.pid"; LC_ALL=C ps -o lstart= -p "$pid" | tr -s ' ' >"$D/run/web-x.start"
is "a recorded process is found" "$(recorded_pid web-x)" "$pid"
echo "Thu Jan 1 00:00:00 1970" >"$D/run/web-x.start"
is "another process with its number is not it" "$(recorded_pid web-x)" ""
rm "$D"/run/web-x.*

# --- memguard: what it stops, and what never
cat >"$T/idle.c" <<'C'
#include <stdlib.h>
#include <string.h>
#include <unistd.h>
int main(int n, char **a) { size_t mb = atoi(a[1]); char *p = malloc(mb << 20); memset(p, 1, mb << 20); sleep(300); return p[0] - 1; }
C
cc -o "$T/idle" "$T/idle.c"
mkdir -p "$D/bin" "$T/elsewhere"; cp "$T/idle" "$D/bin/rustc"; cp "$T/idle" "$D/bin/postgres"; cp "$T/idle" "$T/elsewhere/rustc"
real_ps=$(command -v ps); real_pgrep=$(command -v pgrep)
# Only the processes the test made, for a listing of all; `ps -p` and `pgrep -P` are about one and stay. On macOS the
# listing has no memory for any, as the real one after half a minute without work: the guard asks the kernel.
cat >"$T/bin/ps" <<P
#!/bin/bash
case " \$* " in *" -p "*) exec $real_ps "\$@" ;; esac
case "$OSTYPE \$*" in darwin*rss=*) forget='\$3=0' ;; *) forget= ;; esac
$real_ps "\$@" | awk "NR==FNR {ok[\\\$1]=1; next} \\\$1 in ok {\$forget; print}" $T/visible -
P
cat >"$T/bin/top" <<P
#!/bin/bash
$(command -v top) "\$@" | awk 'NR==FNR {ok[\$1]=1; next} int(\$1) in ok' $T/visible -
P
cat >"$T/bin/pgrep" <<P
#!/bin/bash
case " \$* " in *" -P "*) exec $real_pgrep "\$@" ;; esac
exit 1
P
chmod +x "$T/bin/"*
"$D/bin/postgres" 40 & made+=($!); postgres=$!; disown
"$D/bin/rustc" 40 & made+=($!); older=$!; disown
sleep 1.2
"$D/bin/rustc" 40 & made+=($!); younger=$!; disown
sleep 1.2
# Without a parent: what this shell starts belongs to the agent that runs the test.
stranger=$(cd "$T/elsewhere" && { ./rustc 40 >/dev/null 2>&1 & echo $!; }); made+=("$stranger")
printf '%s\n' "$postgres" "$older" "$younger" "$stranger" >"$T/visible"
# memguard while memory is as short as can be, until it has said something and a moment (or some seconds) longer: how
# long a round takes is the machine's to say. What it says is in guard.log.
guard() { # what it says (extended regular expression), seconds longer, arguments…
  local pid
  PATH=$T/bin:$PATH TOKULY_MEMGUARD_MB=99999999 TOKULY_MEMGUARD_FLOOR_MB=99999999 TOKULY_MEMGUARD_SWAP_MB=0 \
    bash "$T/guard/memguard.sh" "${@:3}" >"$T/guard.log" 2>&1 & pid=$!; made+=("$pid"); disown
  within 30 grep -qE "$1" "$T/guard.log"; sleep "$2"; kill_tree "$pid"
}
mkdir "$T/guard"; cp "$here/memguard.sh" "$here/machine.sh" "$T/guard/"
# macOS cannot be made short of memory by a setting: the kernel's word comes from the test.
[ -d /proc/self ] || echo 'memory_level() { echo 4; }' >>"$T/guard/machine.sh"
# On Linux everything is ours, and the youngest is the stranger.
first=$younger; [ -d /proc/self ] && first=$stranger
is "a dry run names the youngest compiler" "$(guard "would stop" 1 --dry-run; grep -cE "would stop compiler .*rustc.* pid $first\$" "$T/guard.log")" 1
is "and stops nothing" "$(kill -0 "$postgres" && kill -0 "$older" && kill -0 "$younger" && kill -0 "$stranger" && echo all)" all
guard ": stopping " 1
is "then it is stopped" "$(kill -0 "$first" 2>/dev/null || echo gone)" gone
is "one in a round" "$(grep -c stopping "$T/guard.log"), $(kill -0 "$older" && echo older runs)" "1, older runs"
[ -d /proc/self ] || is "another project's compiler is left alone" "$(kill -0 "$stranger" && echo runs)" runs
is "a database is left alone" "$(kill -0 "$postgres" && echo runs)" runs
printf '%s\n' "$postgres" >"$T/visible"
is "with only that left it says so once, and what is largest" \
  "$(guard "nothing left" 3; grep -cE "nothing left that may be stopped; the largest are .*postgres \(0.0 GB\) pid $postgres\$" "$T/guard.log")" 1
printf '%s\n' "$postgres" "$older" "$younger" "$stranger" >"$T/visible"

# A server holds its memory in what it started (pnpm and Vite), and only one worth stopping is stopped.
"$T/idle" 310 & made+=($!); web=$!; disown; sleep 1
printf '%s\n' "$web" "$older" >"$T/visible"
echo "$web" >"$D/run/web-mine.pid"; LC_ALL=C ps -o lstart= -p "$web" | tr -s ' ' >"$D/run/web-mine.start"
mkdir -p "$D/logs"; echo "Listening" >"$D/logs/web-mine.log"
guard ": stopping " 1
is "the biggest goes first, and the guard names the server it stops" \
  "$(sed -n 's/.*: stopping \([a-z -]*\), .*/\1/p' "$T/guard.log"; kill -0 "$older" && echo the compiler runs)" "$(printf 'extra web server web-mine\nthe compiler runs')"
is "a checkout's web server that is stopped has it in its own log" \
  "$(kill -0 "$web" 2>/dev/null || echo gone), $(grep -c Listening "$D/logs/web-mine.log"), $(grep -c "memguard stopped this server" "$D/logs/web-mine.log")" "gone, 1, 1"
is "and the list of all that was stopped" "$(grep -c "memguard: extra web server web-mine, .* pid $web " "$D/logs/kills.log")" 1
rm "$D"/run/web-mine.*
# The recorded process of the second is a shell, and what it holds is its child's (pnpm and Vite).
serve() { "${@:2}" & made+=($!); echo $! >"$D/run/$1.pid"; LC_ALL=C ps -o lstart= -p $! | tr -s ' ' >"$D/run/$1.start"; disown; }
serve web-a "$T/idle" 310; small=$(cat "$D/run/web-a.pid")
serve web-b bash -c "'$T/idle' 420 & wait"; big=$(cat "$D/run/web-b.pid"); sleep 1
printf '%s\n' "$small" "$big" "$(pgrep -P "$big")" >"$T/visible"
guard ": stopping " 1
is "of two the one that holds more goes first, with what it started" \
  "$(grep -c "stopping extra web server web-b, bash (0.4 GB with what it started) pid $big" "$T/guard.log"), $(kill -0 "$small" && echo the other runs)" "1, the other runs"
rm "$D"/run/web-[ab].*
kill "$small"
serve web-c "$T/idle" 60; tiny=$(cat "$D/run/web-c.pid"); sleep 1
printf '%s\n' "$tiny" >"$T/visible"
is "a server that holds next to nothing stays" "$(guard "nothing left" 1; grep -c 'nothing left that may be stopped' "$T/guard.log") $(kill -0 "$tiny" && echo runs)" "1 runs"
rm "$D"/run/web-c.*

# --- a guard whose script changed
mkdir "$T/renews"; cp "$here/machine.sh" "$T/renews/"
cat >"$T/renews/guard.sh" <<S
. "$T/renews/machine.sh"
watch_own_files "$T/renews/guard.sh" "$T/renews/machine.sh"
before_renewal() { echo ends what it has running; }
echo "first \$\$ \$*"
while sleep 0.3; do renew "\$@"; done
S
bash "$T/renews/guard.sh" one "two three" >"$T/renews/log" & made+=($!); guard=$!; disown
within 5 grep -q first "$T/renews/log"
echo 'while true; do' >"$T/renews/new"; mv "$T/renews/guard.sh" "$T/renews/old"; mv "$T/renews/new" "$T/renews/guard.sh"; sleep 2
is "what is not a script yet is not started" "$(wc -l <"$T/renews/log" | tr -d ' '), $(kill -0 "$guard" && echo runs)" "1, runs"
sed 's/echo "first/echo "second/' "$T/renews/old" >"$T/renews/new"; mv "$T/renews/new" "$T/renews/guard.sh"
within 8 grep -q second "$T/renews/log"
is "a guard whose script changed starts again, the same process with the same arguments" \
  "$(sed 1d "$T/renews/log" | sed 's/^....-..-.. ..:..:.. //' | tr '\n' ';')" \
  "guard.sh or what it reads has changed: it starts again (pid $guard);ends what it has running;second $guard one two three;"

# --- macOS: how long a warning lasts, and how fast swap grows
if [ ! -d /proc/self ]; then
  is "a warning counts when it lasts a minute, and so does fast swap" "$(
    memory_level() { echo "$told"; }; swap_used_mb() { echo "$used"; }
    while read -r SECONDS told used; do memory_state; printf '%s ' "$MEMORY_STATE"; done <<'S'
0 1 100
10 2 100
40 2 100
50 1 100
60 2 100
110 2 100
125 2 100
130 2 100
200 1 100
210 1 2200
220 4 2200
S
  )" "ok ok ok ok ok ok short ok ok short critical "
fi

# --- which guards run
mkdir -p "$T/machine"; echo 'sleep 300' >"$T/machine/testguard.sh"
bash -c 'sleep 300; : machine/testguard.sh' & made+=($!); disown
bash "$T/machine/testguard.sh" --dry-run & made+=($!); disown
is "a dry run, or a shell that names the script, is not the guard" "$(guard_pids testguard)" ""
bash "$T/machine/testguard.sh" & made+=($!); acting=$!; disown
within 5 guard_running testguard
is "the guard that acts is" "$(guard_pids testguard)" "$acting"

# --- rustc-gate and tsc-gate: never more at once than fit, and all of them in the end
cat >"$D/libexec/sccache" <<'S'
#!/bin/bash
me=$(mktemp "$COUNT/in.XXXXXX"); ls "$COUNT"/in.* 2>/dev/null | wc -l >>"$COUNT/seen"; sleep 0.6; rm "$me"
S
chmod +x "$D/libexec/sccache"; cp "$here/tsc-gate" "$D/libexec/"
most() { sort -n "$1/seen" | tail -1 | tr -d ' '; }
export TOKULY_ROOM_MB= # what else runs on the machine is not waited for
export RUSTC_GATE_START_MB=0 TSC_GATE_START_MB=1 TSC_GATE_SETTLE=0
mkdir -p "$T/count/rustc" "$T/count/tsc" "$T/checkout/tools/agent/machine"; touch "$T/checkout/tools/agent/machine/machine.sh"
n=$(($(gate_number rustc) + 5)); jobs=()
for i in $(seq $n); do (cd "$T/checkout" && COUNT=$T/count/rustc bash "$here/rustc-gate" rustc --crate-name "c$i" --emit=metadata x.rs) & jobs+=($!); done
wait "${jobs[@]}"
is "every compilation ran" "$(wc -l <"$T/count/rustc/seen" | tr -d ' ')" "$n"
is "at most $(gate_number rustc) at once" "$([ "$(most "$T/count/rustc")" -le "$(gate_number rustc)" ] && echo yes)" yes
cat >"$T/bin/jest" <<'S'
#!/bin/bash
exec "$TOKULY_DEV_HOME/libexec/sccache"
S
chmod +x "$T/bin/jest"; cp "$T/bin/jest" "$T/bin/tsc"; rm "$T/bin/ps" "$T/bin/pgrep"
n=$(($(gate_number tsc) + 3)); jobs=()
for i in $(seq $n); do (cd "$T/checkout" && PATH=$T/bin:$PATH COUNT=$T/count/tsc "$D/libexec/tsc-gate" -c "true && tsc --noEmit" 2>/dev/null) & jobs+=($!); done
wait "${jobs[@]}"
is "every type check ran" "$(wc -l <"$T/count/tsc/seen" | tr -d ' ')" "$n"
is "at most $(gate_number tsc) at once" "$([ "$(most "$T/count/tsc")" -le "$(gate_number tsc)" ] && echo yes)" yes
mkdir "$T/count/tests"; cp "$T/bin/jest" "$T/bin/vitest"; jobs=()
for i in $(seq $n); do (cd "$T/checkout" && PATH=$T/bin:$PATH COUNT=$T/count/tests "$D/libexec/tsc-gate" -c "$([ $((i % 2)) = 0 ] && echo vitest run || echo jest)" 2>/dev/null) & jobs+=($!); done
wait "${jobs[@]}"
is "every test run ran" "$(wc -l <"$T/count/tests/seen" | tr -d ' ')" "$n"
is "at most $(gate_number tsc) of jest and vitest at once" "$([ "$(most "$T/count/tests")" -le "$(gate_number tsc)" ] && echo yes)" yes
is "a check inside a check does not wait for a second slot" "$(cd "$T/checkout" && PATH=$T/bin:$PATH COUNT=$T/count/tsc TSC_GATE_SLOTS=1 timeout 10 "$D/libexec/tsc-gate" -c "tsc && $D/libexec/tsc-gate -c jest" 2>&1; echo $?)" 0
is "another script runs as under sh, with its exit code" "$(cd "$T/checkout" && "$D/libexec/tsc-gate" -c 'echo "$0-tscache"; exit 7'; echo $?)" "$(sh -c 'echo "$0-tscache"'; echo 7)"

# --- what fits beside what runs (macOS)
if [ ! -d /proc/self ]; then
  unset TOKULY_ROOM_MB
  # shellcheck disable=SC2317 # called by what is tested
  room() ( # what runs, kind…: what `room_for` says of each kind, on a Mac of 36 GB
    machine_gb() { echo 36; }
    running=$1; shift; jobs_running() { tr ' ' '\n' <<<"$running"; }
    for kind; do room_for "$kind" && echo "$kind fits" || echo "$ROOM_SAYS"; done
  )
  three="emulator emulator emulator"
  is "three emulators with a Metro each, the shared servers and a web build fit" "$(room "$three metro metro metro vite" web-build)" "web-build fits"
  is "three emulators and the app's tests fit; with an Android build they do not, and it says so" \
    "$(room "$three metro" app-tests; room "$three metro app-tests" android-build)" "app-tests fits
an Android build (9.2 GB) does not fit beside a run of the app's tests (6.3 GB), 3 emulators (18.5 GB), a Metro (1.2 GB): together more than the 32.0 GB there are for us"
  is "a browser test run counts by its workers" "$(room "$three metro metro metro metro vite vite" browser-tests-3 browser-tests-6 | cut -c1-55)" "browser-tests-3 fits
a browser test run with 6 at once (7.9 GB) does not fit"
  fits_beside() { [ "$(room "metro vite $1" "$2")" = "$2 fits" ] || echo "$2 does not fit beside $1"; }
  is "the combinations mac.md names fit beside the shared web and Metro" "$(
    fits_beside "$three metro metro metro vite browser-tests-1 browser-tests-1" web-build
    fits_beside "$three metro metro metro web-build" browser-tests-2
    fits_beside "emulator emulator metro metro app-tests" browser-tests-2; fits_beside "emulator emulator metro metro" android-build
    fits_beside "emulator metro android-build app-tests" web-build)" ""
  is "alone everything fits" "$(room "" android-build emulator)" "android-build fits
emulator fits"
  # The jobs by what they are called with, and only ours.
  mkdir -p "$D/x/vite/bin" "$D/x/jest/bin" "$T/elsewhere/vite/bin" "$D/run/playwright-slots"
  for file in "$D/x/vite/bin/vite.js" "$D/x/jest/bin/jest.js" "$D/x/jest/bin/other.js" "$T/elsewhere/vite/bin/vite.js"; do echo 'setTimeout(() => 0, 3e5)' >"$file"; done
  visible=()
  for one in "$D/x/vite/bin/vite.js build" "$D/x/vite/bin/vite.js dev --port 1" "$D/x/jest/bin/jest.js src" "$D/x/jest/bin/other.js org.gradle.launcher.daemon.bootstrap.GradleDaemon 9" "$T/elsewhere/vite/bin/vite.js build"; do
    # shellcheck disable=SC2086 # a command line
    pid=$(cd "$T/elsewhere" && { node $one >/dev/null 2>&1 & echo $!; }); made+=("$pid"); visible+=("$pid")
  done
  echo "pid=${visible[0]} workers=2 since=now" >"$D/run/playwright-slots/1.holder"; echo "pid=999999 since=now" >"$D/run/playwright-slots/2.holder"
  sleep 1
  real_list() { printf '%s\n' "${visible[@]}" >"$T/visible"; (ps() { case " $* " in *" -p "*) command ps "$@" ;; *) command ps "$@" | awk 'NR==FNR {ok[$1]=1; next} $1 in ok' "$T/visible" - ;; esac; }; jobs_running | sort | tr '\n' ' '); }
  is "what runs is known by its command, a stranger's build left out" "$(real_list)" "app-tests browser-tests-2 idle-gradle vite web-build "
  echo "pid=${visible[3]} since=now" >"$D/run/android-build.holder"
  is "a daemon that builds is a build, not an idle one" "$(real_list)" "android-build app-tests browser-tests-2 vite web-build "
  rm "$D/run/android-build.holder"
  mkdir "$D/run/android-build.waiting"; touch "$D/run/android-build.waiting/${visible[3]}"
  is "the daemon of a build that waits is no idle one, for itself and for whoever asks beside it" "$(real_list)" "app-tests browser-tests-2 vite web-build "
  rm -r "$D/run/android-build.waiting"
  rm "$D"/run/playwright-slots/*.holder
  # One waits until there is room, saying so once, and leaves word that room is wanted.
  waits() { # what runs for two seconds, kind
    local until=$((SECONDS + 2)) running=$1
    (jobs_running() { [ "$SECONDS" -ge "$until" ] || tr ' ' '\n' <<<"$running"; }
     machine_gb() { echo 36; }
     (sleep 1; room_wanted && echo wanted) &
     TOKULY_ROOM_LOOK=0.3 TOKULY_ROOM_SETTLE=0 wait_for_room "$2" 2>&1; wait; room_wanted || echo "no longer")
  }
  is "a start that does not fit waits, says for what, and starts when it does" "$(waits "$three app-tests" android-build | sed 's/beside.*waiting/…/')" "room: an Android build (9.2 GB) does not fit …
wanted
room: there is room now, starting
no longer"
  # The line: who waits (seconds ago, kind), then who asks last, or `emulators`: whether a free one makes way.
  turn() ( # what runs, kind that asks, ago:kind…
    machine_gb() { echo 36; }
    running=$1 asks=$2 line=$D/run/room.line; shift 2; jobs_running() { tr ' ' '\n' <<<"$running"; }
    rm -rf "$line"; mkdir "$line"
    for one; do echo "${one#*:}" >"$line/$(($(date +%s) - ${one%%:*}))-${WAITER:-$$}"; done
    if [ "$asks" = emulators ]; then emulators_make_way && echo "$ROOM_SAYS" || echo stay
    else room_turn "$asks" "$line/9999999999-$$" && echo goes || echo "$ROOM_SAYS"; fi
    rm -r "$line"
  )
  ends="emulator emulator metro metro metro app-tests browser-tests-2"
  is "a small job goes past a big one that does not fit" "$(turn "$three app-tests" browser-tests-1 "300:android-build")" goes
  is "once the big one has waited ten minutes, it goes next" "$(turn "$ends" browser-tests-1 "660:android-build")" "an Android build has waited 11 minutes and goes next"
  is "while emulators are what it waits for, small ones go on, and a free emulator makes way" \
    "$(turn "$three metro metro metro vite" browser-tests-1 "660:android-build"; turn "$three metro metro metro vite" emulators "660:android-build")" "goes
an Android build has waited 11 minutes for the room of an emulator"
  is "a free emulator stays before that, and where the job would fit without the ones that end" \
    "$(turn "$three metro metro metro vite" emulators "300:android-build"; turn "$ends" emulators "660:android-build")" "stay
stay"
  is "of two that fit, the one that came first" "$(turn "$three" browser-tests-1 "20:web-build")" "a web build came first and fits"
  is "one that was killed while it waited holds up nobody" "$(WAITER=999999 turn "$ends" browser-tests-1 "660:android-build")" goes
  # As it is: a big one waits, a small one comes later and starts first, and the big one once there is room.
  passes() (
    machine_gb() { echo 36; }
    export TOKULY_ROOM_LOOK=0.3 TOKULY_ROOM_SETTLE=0
    jobs_running() { [ -e "$T/room-there" ] || tr ' ' '\n' <<<"$three app-tests"; }
    (wait_for_room android-build; echo big) 2>/dev/null & sleep 1.2
    (wait_for_room browser-tests-1; echo small) 2>&1
    touch "$T/room-there"; wait; rm "$T/room-there"; ls "$D/run/room.line"
  )
  is "in the line itself the small one passes, the big one follows, and no ticket is left" "$(passes)" "small
big"
fi

export TOKULY_ROOM_MB=

# --- the gates' copies
mkdir -p "$T/gates" "$HOME/.cargo/bin"; for one in machine.sh tsc-gate rustc-gate one-android-build.gradle; do cp "$here/$one" "$T/gates/"; done
echo old >"$D/libexec/tsc-gate"; echo "plain sccache" >"$HOME/.cargo/bin/sccache"
is "a pull renews the gates that are there, and no other program" \
  "$(renew_gates "$T/gates" | wc -l | tr -d ' '), $(cmp "$here/tsc-gate" "$D/libexec/tsc-gate" && echo current), $(cat "$HOME/.cargo/bin/sccache"), $([ -e "$HOME/.gradle" ] || echo no gradle)" "1, current, plain sccache, no gradle"

# --- diskguard: earlier builds, never the two newest or a fresh one
crate=$D/target/mine/debug/build/tokuly-chat
ago() { date -d "$1 minutes ago" +%Y%m%d%H%M 2>/dev/null || date -v-"$1"M +%Y%m%d%H%M; }
build() { # hash, minutes since it was built, and since it was first built there
  mkdir -p "$crate/$1/out"; head -c 4096 /dev/zero >"$crate/$1/out/libtokuly_chat-0123456789abcdef.rlib"; echo >"$crate/$1/out/small.d"
  touch -t "$(ago "$2")" "$crate/$1/out"; touch -t "$(ago "${3:-$2}")" "$crate/$1"
}
build a 200; build b 100; build c 90; build d 50; build e 12 300; build f 11 400
mkdir -p "$T/tmp/jest_rs" "$T/tmp/tokuly-left"; touch "$T"/tmp/jest_rs/{old,fresh} "$T/tmp/tokuly-now" "$T/tmp/others"
touch -t "$(ago 3000)" "$T/tmp/jest_rs/old" "$T/tmp/tokuly-left" "$T/tmp/others"
is "diskguard lists the earlier builds" "$(bash "$here/diskguard.sh" --list-earlier | sed 's|.*/||' | sort | tr '\n' ' ')" "a b c d "
is "and lists without removing" "$(ls "$crate" | wc -l | tr -d ' ')" 6
bash "$here/diskguard.sh" --once >/dev/null
is "of the temporary files the old ones of the tools and tests go" "$(cd "$T/tmp" && find jest_rs* tokuly-* others | sort | tr '\n' ' ')" "jest_rs jest_rs/fresh others tokuly-now "
scratch() { # of a session in the checkout <name>, <minutes> old
  local dir; dir=$T/tmp/claude-$(id -u)/$(sed 's/[^a-zA-Z0-9]/-/g' <<<"$HOME/.t3/worktrees/better-tokuly")-$1
  mkdir -p "$dir/session"; touch "$dir/session/notes"; touch -t "$(ago "$2")" "$dir/session/notes" "$dir/session" "$dir"
}
mkdir -p "$HOME/.t3/worktrees/better-tokuly/here"; scratch here 3000; scratch gone 3000; scratch left 100
mkdir -p "$T/tmp/claude-$(id -u)/-home-another-project"; touch -t "$(ago 3000)" "$T/tmp/claude-$(id -u)/-home-another-project"
bash "$here/diskguard.sh" --once >/dev/null
is "so do the scratch folders of sessions whose checkout is gone, a day later, and nobody else's" \
  "$(ls "$T/tmp/claude-$(id -u)" | sed 's/.*-//' | sort | tr '\n' ' ')" "here left project "
rm -r "$HOME/.t3" "$T/tmp/claude-$(id -u)"
# One round. Nothing is looked at before it was seen idle: the test writes down since when.
round() { bash "$here/diskguard.sh" --once "$@"; }
idle_for() { # minutes, directory below the home…
  local minutes=$1 dir; shift
  for dir; do echo "$D/$dir" >"$D/run/diskguard-seen/$(tr / _ <<<"$dir")"; touch -t "$(ago "$minutes")" "$D/run/diskguard-seen/$(tr / _ <<<"$dir")"; done
}
state_of() { mkdir -p "$D/$1/debug/incremental/chat-$2"; echo >"$D/$1/debug/incremental/chat-$2/x"; touch -t "$(ago "$2")" "$D/$1/debug/incremental/chat-$2"; }
state_of target/mine 200; state_of target/mine 20
round >/dev/null
is "one never seen before counts from now: nothing goes" "$(ls "$crate" | wc -l | tr -d ' ')" 6
idle_for 10 target/mine
is "a dry round names the earlier builds" "$(round --dry-run | sed -n 's|^  .*/tokuly-chat/||p' | sort | tr '\n' ' ')" "a b c d "
is "and removes none" "$(ls "$crate" | wc -l | tr -d ' ')" 6
(exec 9>"$D/target/mine/debug/.cargo-lock"; flock 9; round) >/dev/null
is "none go while cargo builds there" "$(ls "$crate" | wc -l | tr -d ' ')" 6
idle_for 10 target/mine
round >/dev/null
is "they go when it does not; the two newest stay" "$(ls "$crate" | tr "\n" " ")" "e f "
is "and with them the old incremental state" "$(ls "$D/target/mine/debug/incremental")" chat-20

# Too little room, however much there is: what is not in use goes, and only that.
directory() { mkdir -p "$D/$1/debug/build/x/1/out"; touch "$D/$1/CACHEDIR.TAG" "$D/$1/debug/.cargo-lock"; cp "$T/idle" "$D/$1/debug/tokuly"; cp "$T/idle" "$D/$1/debug/build/x/1/out/test-1"; touch -t "$(ago 100)" "$D/$1/debug/build/x/1/out"; state_of "$1" 20; }
for one in idle locked testing cargoes serving just lost; do directory "target/$one"; [ "$one" = lost ] || mkdir -p "$D/wt/$one"; done
directory wt/idle/backend/target
all="target/idle target/locked target/testing target/cargoes target/serving target/just target/lost wt/idle/backend/target"
round >/dev/null # sees them for the first time
flock "$D/target/locked/debug/.cargo-lock" sleep 300 & made+=($!); disown
"$D/target/testing/debug/build/x/1/out/test-1" 1 & made+=($!); disown
cp "$T/idle" "$T/elsewhere/cargo"; CARGO_TARGET_DIR=$D/target/cargoes "$T/elsewhere/cargo" 1 & made+=($!); disown
"$D/target/serving/debug/tokuly" 1 & made+=($!); disown
sleep 1
# shellcheck disable=SC2086 # several
idle_for 90 $all target/mine; idle_for 10 target/just
DISKGUARD_THRESHOLD_GB=99999999 round >"$T/disk.log"
left() { for one in $all; do [ ! -d "$D/$one" ] || echo "$one:$(ls "$D/$one/debug/build" "$D/$one/debug/incremental" | grep -cE '^(x|chat)')"; done | tr '\n' ' '; }
is "without room, what is not in use goes, and only that" "$(left)" \
  "target/idle:0 target/locked:2 target/testing:2 target/cargoes:2 target/serving:0 target/just:2 "
is "what belongs to nobody goes first" "$(sed -n 's/.*removed the build directory of \([^,]*\),.*/\1/p' "$T/disk.log" | sort | tr '\n' ' ')$(grep -n 'incremental state of' "$T/disk.log" | head -1 | cut -d: -f1)" "target/lost wt/idle/backend/target 3"
is "a server's program stays" "$([ -x "$D/target/serving/debug/tokuly" ] && echo there)" there
is "and it says that this was not enough" "$(grep -c 'in use' "$D/run/diskguard.over")$(grep -c 'FAIL no room' "$T/disk.log")" 11
round >/dev/null
is "until there is room again" "$([ -e "$D/run/diskguard.over" ] || echo gone)" gone
hourly() { # when the last round was, in minutes
  touch -t "$(ago "$1")" "$D/run/diskguard.hourly"
  DISKGUARD_LOOK=1 bash "$here/diskguard.sh" >"$T/hourly.log" & made+=($!); local guard=$!; disown
  within "$2" grep -q 'diskguard alive' "$T/hourly.log" && echo done
  kill "$guard"
}
is "a diskguard that starts again keeps the time of its hourly round" "$(hourly 61 20), $(hourly 50 4)" "done, "

# --- build-box.sh: what runs there ends with its connection
there() { TOKULY_DEV_HOME=$D BUILD_BOX_SILENCE=2 bash "$here/build-box.sh" --there copy "$1"; }
mkdir -p "$D/logs"
beat() { while echo; do sleep 0.5; done 2>/dev/null; }
is "a command's output and exit code come back" "$(there 'echo out; echo err >&2; exit 7' < <(beat) 2>&1; echo $?)" "out
err
7"
is "one that takes longer than the silence is left alone while the other side is there" "$(there 'sleep 4; echo done' < <(beat))" done
there "sleep 301 & echo \$! >$T/child; sleep 302" < <(sleep 1) >/dev/null 2>&1; code=$?
is "cut off, it is stopped" "$code" 143
child=$(cat "$T/child"); made+=("$child")
is "and so is what it started" "$(within 3 sh -c "! kill -0 $child 2>/dev/null" && echo stopped)" stopped
there "sleep 303 & echo \$! >$T/child; sleep 304" < <(echo; sleep 30) >/dev/null 2>&1
is "a connection that says nothing any more counts as gone" "$(within 3 sh -c "! kill -0 $(cat "$T/child") 2>/dev/null" && echo stopped)" stopped
is "it is written down" "$(grep -c 'stopped the run of copy' "$D/logs/kills.log")" 2

# --- api-here: a server of an older API is told by what it answers
versions=$(. "$here/own-server.sh"; for pair in "42.9 43.1" "43.1 43.1" "43.10 43.9" "43.9 43.10" "44.0 43.1"; do older_version $pair && printf 'older ' || printf 'fine '; done)
is "a version is older by its numbers" "$versions" "older fine fine older fine "
cat >"$T/api.mjs" <<'JS'
import { createServer } from "node:http";
const server = createServer((_, answer) => answer.writeHead(200, { "Tokuly-API-Version": "42.9" }).end("ok"));
server.listen(0, "127.0.0.1", () => console.log(server.address().port));
JS
node "$T/api.mjs" >"$T/api.port" & made+=($!); api=$!; disown
within 10 test -s "$T/api.port"
is "a server says its version" "$(. "$here/own-server.sh"; api_version_at "$(cat "$T/api.port")" "$api")" 42.9
mkdir -p "$T/known"; echo port=58999 >"$T/known/there.server"
known() { (RUN="$T/known"; REPO=$(cd "$here/../../.." && pwd); . "$here/own-server.sh"; own_api_known "$1") 2>&1 && echo fine; }
is "an API that was started is known, also while it is stopped" "$(known 58999)" fine
is "so is one that answers" "$(known "$(cat "$T/api.port")")" fine
# A process that ended meanwhile is no words on the error stream, which a service writes into its log.
is "of a process that is gone nothing is said" "$(proc_args 999999999 2>&1; proc_env 999999999 HOME 2>&1)" ""
is "for one that is not there no web is started" "$(known 58998 | cut -c1-41)" "dev.sh: there is no API at port 58998, so"
kill "$api"
is "one that ended says none" "$(. "$here/own-server.sh"; api_version_at "$(cat "$T/api.port")" "$api" || echo ended)" ended

# --- the shared servers: what process-compose says of one, and whether it is looked after
servers=$(. "$here/servers.sh"
  servers_ask() { cat <<'L'
PID   NAME    NAMESPACE   STATUS       AGE   HEALTH      RESTARTS   EXITCODE
12    infra   default     Launched     1s    Ready       0          0
13    api     default     Running      2m    Not Ready   3          0
0     web     default     Restarting   0s    -           7          1
0     metro   default     Completed    0s    -           0          0
L
  }
  for name in infra api web metro none; do printf '%s,%s;' "$(server_state $name)" "$(server_kept $name && echo kept)"; done)
is "a server's state is read" "$servers" "Launched Ready 0,kept;Running - 3,kept;Restarting - 7,kept;Completed - 0,;,;"

# --- emulator-lock: Maestro starts once its emulator answers adb, which loses a running one for some seconds
mkdir -p "$T/sdk"; cp "$here/emulator-lock" "$T/sdk/maestro"
printf '#!/bin/bash\necho "asks $(($(date +%%s) - %s)) $*"\n' "$(date +%s)" >"$T/sdk/maestro.real"
cat >"$T/sdk/adb" <<A
#!/bin/bash
[ "\$*" = "-s emulator-5556 wait-for-device" ] || exit 9
until [ -e "$T/answers" ]; do sleep 0.2; done
A
chmod +x "$T/sdk"/*
flow() { PATH=$T/sdk:$PATH ANDROID_SERIAL=emulator-5556 "$T/sdk/maestro" test a.yaml 2>&1; }
(sleep 3; touch "$T/answers") &
asked=$(flow)
is "a flow waits for its emulator to answer" "$(echo "$asked" | sed -n 's/^asks \([0-9]*\) \(.*\)/\1 \2/p' | awk '{print ($1 >= 2 ? "after" : "before"), $2, $3, $4}')" "after --device=emulator-5556 test a.yaml"
rm "$T/answers"; sed -i.bak 's/^ANSWER_SECONDS=.*/ANSWER_SECONDS=1/' "$T/sdk/maestro"
is "one that never answers is named, and no flow starts" "$(flow | grep -c 'emulator-5556 has not answered adb for 1 seconds'), $(flow | grep -c asks)" "1, 0"
is "inside android.sh use too" "$(TOKULY_EMULATOR_LOCK=held TOKULY_EMULATOR=2 flow | grep -c 'has not answered')" 1
touch "$T/answers"; printf '#!/bin/bash\nexit 1\n' >"$T/sdk/maestro.real"
{ echo "2020-01-01 00:00:00 stopping emulator-5556: long ago"; echo "$(date '+%F %T') stopping emulator-5554: another"
  echo "$(date '+%F %T') stopping emulator-5556: nobody held its lock"; } >"$D/logs/emulator-idle.log"
{ echo "$(date '+%F %T') short: stopping compiler rustc pid 1"; echo "$(date '+%F %T') short: stopping extra web server metro-mine, node pid 2"; } >"$D/logs/memguard.log"
# The clock of the test and the script's may be a second apart.
sed -i.bak 's/began=$(date +%s)/began=$(($(date +%s) - 30))/' "$T/sdk/maestro"
is "a flow that failed says what the machine stopped meanwhile, and only that" \
  "$(flow | sed -n 's/^[0-9: -]* \(short: \)*stopping //p' | tr '\n' ';')" "emulator-5556: nobody held its lock;extra web server metro-mine, node pid 2;"
rm "$D/logs/emulator-idle.log" "$D/logs/memguard.log"

# --- android.sh: the watcher of an idle emulator takes its lock with it when it is killed
perl -e 'sleep 300' -- -port 5554 x & made+=($!); echo $! >"$D/run/emulator.pid"; disown
"$here/../android.sh" stop-when-idle 1 & watcher=$!; made+=("$watcher"); disown
watched() { ! flock -s -n "$D/run/emulator.pid.watch" true; }
asleep() { pgrep -P "$watcher" -x sleep >/dev/null 2>&1 || ps -o ppid=,args= -A | grep -q "^ *$watcher sleep"; }
is "the watcher of an emulator holds its lock" "$(within 5 watched && within 5 asleep && echo yes)" yes
kill -9 "$watcher"
is "killed, it leaves the lock to the next one at once" "$(within 1 flock -s -n "$D/run/emulator.pid.watch" true && echo yes)" yes
# Never the machine's adb: port 5554 is a real emulator's too.
mkdir -p "$D/android/platform-tools"; [ ! -e "$D/android/platform-tools/adb" ] || mv "$D/android/platform-tools/adb" "$T/adb.before"
printf '#!/bin/sh\nexit 1\n' >"$D/android/platform-tools/adb"; chmod +x "$D/android/platform-tools/adb"
TOKULY_EMULATOR_LOOK=1 "$here/../android.sh" stop-when-idle 1 >"$T/idle.log" & made+=($!); disown
sleep 3
is "nobody waits for memory: an emulator that was just let go stays" "$(emulator_running 1 && echo runs)" runs
if [ ! -d /proc/self ]; then
  # A run that comes while a big job waits for an emulator's room does not take the one that is free.
  mkdir -p "$D/run/room.line"; echo android-build >"$D/run/room.line/$(($(date +%s) - 660))-$$"
  TOKULY_ROOM_MB=9500 TOKULY_ROOM_LOOK=1 TOKULY_EMULATORS=2 "$here/../android.sh" use true >"$T/use.log" 2>&1 & use=$!; made+=("$use"); disown
  is "a run leaves a free emulator to the job that waits for its room" \
    "$(within 8 grep -q "Android build has waited 11 minutes for the room of an emulator: the first that is free makes way" "$T/use.log" && flock -n "$D/run/emulator.lock" true && echo free)" free
  kill "$use"; rm -r "$D/run/room.line"
fi
touch "$D/run/room.wanted"
gone() { ! emulator_running 1; }
is "somebody does: it makes way at the next look, and it says so" \
  "$(within 8 gone && echo gone) $(grep -c "nobody held its lock for 0 minutes, and a job waits for its memory" "$T/idle.log")" "gone 1"
is "and the list of all that was stopped names the rule" \
  "$(grep -c "android.sh stop emulator-5554 (its idle rule: nobody held its lock for 0 minutes, and a job waits for its memory): pid" "$D/logs/kills.log")" 1
rm -f "$D/run/emulator.pid" "$D/run/room.wanted" "$D/android/platform-tools/adb"
[ ! -e "$T/adb.before" ] || mv "$T/adb.before" "$D/android/platform-tools/adb"

# --- emulator-state.sh: what a run left behind is put back, and what is right is not touched
# The device's programs, which keep what they are told in files of a folder.
V=$T/device; mkdir -p "$V/bin" "$V/state"
device() { printf '#!/bin/bash\ncd "%s/state"\n%s\n' "$V" "$2" >"$V/bin/$1"; chmod +x "$V/bin/$1"; }
device settings 'case $1 in get) cat "$3" 2>/dev/null || echo null ;; put) echo "$4" >"$3"; echo "$3" >>../touched ;; delete) rm -f "$3"; echo "$3" >>../touched ;; esac'
device dumpsys 'cat dialog 2>/dev/null || true'
device am '[ "$1" != broadcast ] || { rm -f dialog; exit; }; l=$(cat running 2>/dev/null || echo en-US); echo "config: mcc310-${l%-*}-r${l#*-}-ldltr-v34"'
device getprop 'cat "$1" 2>/dev/null || true'
device sleep :
device su 'shift 2; echo "$2" >"$1"'
device svc 'echo "$*" >>../touched'
device wm '[ "$2" != reset ] || { rm -f "$1"; exit; }; echo "Physical $1: 1"; [ ! -e "$1" ] || echo "Override $1: 2"'
device cmd 'case "$*" in
  "uimode night") echo "Night mode: $(cat night 2>/dev/null || echo no)" ;; "uimode night no") rm night ;;
  "overlay enable-exclusive"*gestural) echo 2 >navigation_mode ;;
  *get-app-locales*) echo "Locales for the app are [$(cat app 2>/dev/null)]" ;; *set-app-locales*) rm app ;;
  "connectivity airplane-mode disable") rm airplane_mode_on ;; esac'
state() { rm -f "$V/touched"; PATH=$V/bin:$PATH bash "$here/emulator-state.sh" "$@" | tr '\n' ';'; }
echo 1 >"$V/state/hide_error_dialogs"
is "an emulator that is as it should be is left alone" "$(state en-US; cat "$V/touched" 2>/dev/null)" ""
(cd "$V/state"; echo 1.3 >font_scale; echo yes >night; echo 0 >navigation_mode; echo ja-JP | tee running system_locales >persist.sys.locale; echo ja >app
  echo 1 >airplane_mode_on; echo 0 >animator_duration_scale; touch density; echo talkback >enabled_accessibility_services
  rm hide_error_dialogs; echo "Window{1 u0 Application Error: com.google.android.bluetooth}" >dialog)
is "what a run changed is put back, each said" "$(state en-US)" \
  "font_scale was 1.3;animator_duration_scale was 0;enabled_accessibility_services was talkback;dialogs about crashes were shown;a crash dialog was in front;airplane mode was on;the theme was dark;the navigation was by buttons;the display had another density;the app had a language of its own;the language was ja-JP;language;"
# The system starts again.
starts() { cp "$V/state/persist.sys.locale" "$V/state/running"; }
starts
is "and then it is right" "$(state en-US)" ""
echo 1.3 >"$V/state/font_scale"
is "a run that asks for a language gets it, in the middle of the run that alone" "$(state ja-JP only; cat "$V/state/font_scale")" "the language was en-US;language;1.3"
starts
echo en-US | tee "$V/state/system_locales" >"$V/state/persist.sys.locale"
is "a run stopped before the system started again left another language for its next start: put right without one" \
  "$(state ja-JP only; cat "$V/state/persist.sys.locale" "$V/state/system_locales")" "the language of the next start was en-US;ja-JP
ja-JP"
# android.sh looks again after what it put back, and does not go on with an emulator that is not what it says.
{ echo 'set -euo pipefail; ANDROID_SERIAL=one; sleep() { :; }; restart_system() { echo starts; }'
  echo 'state() { local n; n=$(($(cat "$T/looks") + 1)); echo $n >"$T/looks"; eval "$LOOKS"; }'
  sed -n '/^put_right() {/,/^}/p' "$here/../android.sh"; echo 'put_right ja-JP && echo goes on'; } >"$T/right.sh"
right() { echo 0 >"$T/looks"; T=$T LOOKS=$1 bash "$T/right.sh" 2>&1 | tr '\n' ';'; }
is "an emulator whose language took is looked at once more" \
  "$(right '[ $n -gt 1 ] || printf "the language was en-US\nlanguage\n"')" \
  "one is as every run finds it, in ja-JP: the language was en-US;starts;goes on;"
is "one that did not answer is asked again" "$(right '[ $n -gt 1 ]')" "goes on;"
is "one that never answers is said, and nothing goes on" "$(right false)" \
  "one is not in the state every run finds it in, in ja-JP: it did not answer;"

# --- android.sh: stopped with a signal it ends all of its command, a script called by the script too
{ echo 'set -euo pipefail'; sed -n '/^end() {/,/^}/p; /^run() {/,/^}/p; /^unused_for() {/,/^}/p; /^give_back() {/,/^}/p' "$here/../android.sh"
  echo "NESTED=false D='$D' LOCK='$D/run/emulator-9.lock' ANDROID_SERIAL=emulator-5570"; echo 'run "$@"'; } >"$T/run.sh"
printf '#!/bin/bash\necho $$ >"%s/inner"\nfor _ in 1 2 3; do sleep 20; done\n' "$T" >"$T/inner.sh"
printf '#!/bin/bash\nbash "%s/inner.sh"\necho went on >"%s/on"\n' "$T" "$T" >"$T/outer.sh"
bash "$T/run.sh" bash "$T/outer.sh" </dev/null & whole=$!; made+=("$whole")
within 5 test -s "$T/inner"
kill "$whole"; code=0; wait "$whole" || code=$?
is "a stopped run ends the script its script called" "$code $(kill -0 "$(cat "$T/inner")" 2>/dev/null && echo runs) $(cat "$T/on" 2>/dev/null)" "143  "
is "a command's exit code and input go through" "$(echo in | bash "$T/run.sh" bash -c 'cat; exit 7'; echo $?)" "$(printf 'in\n7')"

mkdir -p "$D/logs"; echo pid=9 >"$D/run/emulator-9.lock"
# Held without a use, the emulator is given back; `machine/emulator-lock` notes each call, a flow is one as long as it runs.
unused() { TOKULY_EMULATOR_UNUSED_S=3 TOKULY_EMULATOR_LOOK=1 timeout 20 bash "$T/run.sh" bash -c "$1" 2>&1; echo "$?"; }
is "a command that does not use its emulator is stopped, and told why" "$(unused 'sleep 15; echo not stopped')" \
  "$(printf 'emulator-5570 is given back: this command has not called adb or maestro for 0 minutes\n143')"
is "which the machine's log keeps" "$(grep -c 'emulator-5570 given back' "$D/logs/kills.log")" 1
mkdir -p "$T/sdk"; cp "$here/emulator-lock" "$T/sdk/adb"; printf '#!/bin/bash\n' >"$T/sdk/adb.real"; chmod +x "$T/sdk/adb.real"
is "one that calls adb now and then is not" \
  "$(TOKULY_DEV_HOME=$D TOKULY_EMULATOR_LOCK=held TOKULY_EMULATOR=9 unused "for _ in 1 2 3 4 5 6; do sleep 1; '$T/sdk/adb' shell true; done; echo done")" "$(printf 'done\n0')"
is "and ends without a word about its watcher" "$(unused 'sleep 1.5; exit 4')" 4
is "nor one whose flow runs" "$(unused "echo 1 >'$D/run/emulator-9.lock.flow'; sleep 6; rm '$D/run/emulator-9.lock.flow'; echo done")" "$(printf 'done\n0')"
rm "$D"/run/emulator-9.lock*

# --- dev.sh metro-here: a Metro has its place with an emulator that is held
# A port where a server of another checkout listens, asked for from that checkout, from this one and from outside of both.
mkdir -p "$T/theirs/apps" "$T/ours/apps"; git init -q "$T/theirs"; git init -q "$T/ours"
(cd "$T/theirs/apps" && exec perl -MIO::Socket::INET -e '$s = IO::Socket::INET->new(Listen => 1, LocalAddr => "127.0.0.1"); $| = 1; print $s->sockport, "\n"; sleep 300') >"$T/theirs.port" & theirs=$!; made+=("$theirs"); disown
within 5 test -s "$T/theirs.port"
metro_port_for() { # <checkout>
  (. "$here/machine.sh"; eval "$(sed -n '/^listeners() {/,/^}/p; /^port_is_free_or_mine() {/,/^}/p' "$here/dev.sh")"; cd "$T/$1/apps"; port_is_free_or_mine "$2") 2>&1 | sed "s|$(cd "$T" && pwd -P)|T|g"; }
is "no Metro comes to a port where another checkout's server listens, and it says whose it is" "$(metro_port_for ours "$(cat "$T/theirs.port")")" \
  "metro-here: :$(cat "$T/theirs.port") is taken by pid $theirs, a server of T/theirs, and not of this checkout, T/ours: name another port"
is "its own checkout has it" "$(metro_port_for theirs "$(cat "$T/theirs.port")")" ""
kill "$theirs"; within 5 sh -c "! '$here/../../dev/port-open' $(cat "$T/theirs.port")"
is "and anybody, once that one ended" "$(metro_port_for ours "$(cat "$T/theirs.port")")" ""
is "without an emulator there is no Metro, and it says how to have both" \
  "$(bash "$here/dev.sh" metro-here mine 9 2>&1; echo $?)" "$(printf 'metro-here: a Metro'"'"'s place comes with an emulator, so that nobody has one of the two and waits for the other: tools/agent/android.sh use --metro 9 <command…>\n2')"
{ echo 'set -euo pipefail; RUN=$1; emulator_count() { echo 1; }; wait_for_room() { :; }; connections_to() { echo "${CONNECTED:-0}"; }; stop_here() { echo "stopped $1"; kill "$(cat "$RUN/$1.pid")"; rm "$RUN/$1.pid"; }'
  sed -n '/^metro_hold() {/,/^metro_port() {/p; /^emulator_name() {/p; /^emulator_lock() {/p' "$here/emulators.sh"
  sed -n '/^ends_its_wait() {/,/^}/p; /^extra_server_gate() {/,/^}/p; /^metro_makes_way() {/,/^}/p' "$here/dev.sh"; echo 'EMULATORS_HOME=${RUN%/run}; extra_server_gate metro mine; echo its turn'; } >"$T/turn.sh"
R=$T/turn/run; mkdir -p "$R"
turn() { TOKULY_EMULATOR=2 timeout 2 bash "$T/turn.sh" "$R" 2>&1 | tail -"${1:-1}"; }
other() { bash -c 'exec -a "expo start --dev-client --port 9 x" sleep 300' & made+=($!); echo $! >"$R/metro-other.pid"; disown; echo "$1" >"$R/metro-other.hold"; sleep 0.3; }
echo "pid=1 since=a worktree=/a" >"$R/emulator.lock"; echo "pid=2 since=b worktree=/b" >"$R/emulator-2.lock"
is "with nobody before it, it goes on" "$(turn 9)" "its turn"
bash -c 'exec 7<"$1"; flock 7; exec sleep 300' _ "$R/emulator.lock" & holds=$!; made+=("$holds"); disown
within 5 sh -c "! flock -n '$R/emulator.lock' true"
other "1 pid=1 since=a worktree=/a"
is "one that serves an emulator somebody holds stays" "$(turn)" "metro-here: stopped while it waited: metro-mine was NOT started"
other "2 pid=2 since=b worktree=/b"
is "another one of the same hold makes way" "$(turn 2)" "$(printf 'stopped metro-other\nits turn')"
other "1 pid=7 since=before worktree=/a"
is "one of a hold that is over makes way, whoever has that emulator now" "$(turn 2)" "$(printf 'stopped metro-other\nits turn')"
kill "$holds"; within 5 flock -n "$R/emulator.lock" true
other "1 pid=1 since=a worktree=/a"
is "and one whose holder was killed" "$(turn 2)" "$(printf 'stopped metro-other\nits turn')"
other x; rm "$R/metro-other.hold"
is "one of an older dev.sh stays while an app is connected to it" "$(CONNECTED=1 turn; turn)" "$(printf 'metro-here: stopped while it waited: metro-mine was NOT started\nits turn')"
bash -c 'exec 7>"$1"; flock 7; exec sleep 300' _ "$R/metro-here.lock" & made+=($!); disown
within 5 sh -c "! flock -n '$R/metro-here.lock' true"
is "behind one that waits" "$(turn)" "metro-here: stopped while it waited: metro-mine was NOT started"
is "the shared server serves a checkout of its API, or of an earlier one of its major" "$(
  . "$here/own-server.sh"; eval "$(sed -n '/^app_server() {/,/^}/p' "$here/dev.sh")"; P_WEB=1 want=$(cat "$here/../../../proto/VERSION"); unset TOKULY_DEV_APP_SERVER
  curl() { echo "$answers"; }
  for answers in "$want" "${want%.*}.$((${want#*.} + 1))" "$((${want%.*} + 1)).0" "$((${want%.*} - 1)).99" ''; do (app_server >/dev/null 2>&1) && echo yes || echo no; done | tr '\n' ' ')" "yes yes no no no "
# Two that want an emulator, one of them with a Metro, while somebody stands in the line for a Metro.
{ echo 'set -euo pipefail; D=$1 METRO=$2 METRO_NAME=mine COUNT=2 LOCK=$1/run/both.lock TOKULY_ROOM_LOOK=0.2'
  echo 'held() { false; }; emulators_make_way() { false; }; room_for() { true; }; recorded_pid() { true; }; order() { echo 1; }; on() { true; }; sign() { true; }'
  sed -n '/^metro_line() {/p; /^metro_to_start() {/p; /^step_aside() {/p; /^hold_any() {/,/^}/p' "$here/../android.sh"; echo 'hold_any ready use; echo holds'; } >"$T/both.sh"
timeout 20 bash "$T/both.sh" "${R%/run}" 9 >"$T/both.out" 2>&1 & both=$!
within 5 grep -q "without an emulator" "$T/both.out"
is "who wants a Metro too takes no emulator meanwhile, and lets by who wants none" "$(timeout 5 bash "$T/both.sh" "${R%/run}" ''; cat "$T/both.out")" \
  "$(printf 'holds\nothers wait for a Metro already; waiting for both behind them, without an emulator…')"
kill "${made[$((${#made[@]} - 1))]}"; wait "$both" || true
is "and has both once the line is free" "$(tail -1 "$T/both.out")" holds
if [ ! -d /proc/self ]; then
  # Two emulators may run; there is room for one of them, and none for its Metro beside it.
  two() { TOKULY_DEV_HOME=$D TOKULY_ROOM_MB=$1 METRO=$2 METRO_NAME=mine bash -c '
    set -euo pipefail; . "$1/machine.sh"; jobs_running() { echo emulator; }; eval "$(sed -n "/^one_more_fits() {/p; /^metro_to_start() {/p" "$1/../android.sh")"
    one_more_fits && echo boots || echo waits; metro_to_start && ! room_for metro && echo "waits for both" || echo goes' _ "$here"; }
  is "an emulator with a Metro starts when both fit" "$(two 12700 ''; two 12700 9; two 13900 9; two 7000 9)" "$(printf 'boots\ngoes\nwaits\ngoes\nboots\ngoes\nwaits\nwaits for both')"
fi

# --- dev.sh web-build-here: stopped or killed while it waits for a build or for room, it leaves the queue
{ echo 'set -euo pipefail; . "$1/machine.sh"; RUN=$TOKULY_DEV_HOME/run'
  sed -n '/^ends_its_wait() {/,/^}/p; /^build_gate() {/,/^}/p' "$here/dev.sh"; echo 'build_gate "$RUN/build.log" echo built; cat "$RUN/build.log"'; } >"$T/build.sh"
# Room enough whatever the machine does meanwhile: the jobs that really run count here.
builds() { TOKULY_ROOM_MB=9999999 TOKULY_ROOM_SETTLE=0 bash "$T/build.sh" "$here" 2>&1; }
is "with nobody before it, it builds" "$(builds)" built
free() { flock -n "$D/run/$1.lock" true; }
# There is a line for room on a Mac only (`room_mb`).
for lock in web-build $([ -z "$(TOKULY_ROOM_MB=1 room_mb)" ] || echo room); do for signal in TERM KILL; do
  bash -c 'exec 7>"$1"; flock 7; exec sleep 300' _ "$D/run/$lock.lock" & before=$!; made+=("$before"); disown
  within 5 sh -c "! flock -n '$D/run/$lock.lock' true"
  builds >"$T/build.log" & made+=($!); disown
  within 8 grep -q waiting "$T/build.log"; sleep 0.5
  build=$("$real_pgrep" -f "^bash $T/build.sh"); waiters=$("$real_pgrep" -P "$build")
  kill -"$signal" "$build"; within 3 sh -c "! kill -0 $build 2>/dev/null"
  [ "$lock" = web-build ] || is "$signal while it waits for room: the next build has its turn" "$(within 3 free web-build && echo free)" free
  [ "$signal" = KILL ] || is "stopped while it waits for $lock: nothing of it is left, and it says so" \
    "$(within 3 sh -c "! kill -0 $waiters 2>/dev/null" && echo none; tail -1 "$T/build.log")" "none
web build: stopped while it waited: nothing was built"
  kill "$before"; is "$signal while it waits for $lock: its place goes on" "$(within 5 free "$lock" && echo free)" free
done; done

# --- dev.sh …-here-stop: what runs or is about to run under the name ends, also where one start came over another
W=$T/starts; mkdir -p "$W/run" "$W/logs"
# A start whose build is a `sleep` that goes on until the test lets it, and whose server is another.
{ echo 'set -euo pipefail; W=$1 REPO=$2 TOKULY_DEV_HOME=$1; RUN=$W/run LOGS=$W/logs DETACHED=$REPO/tools/dev/detached; here=$REPO/tools/agent/machine'
  echo '. "$here/machine.sh"; . "$here/own-server.sh"; . "$here/own-start.sh"; take_forwards() { :; }'
  sed -n '/^started_at() {/p; /^record_pid() {/,/^}/p; /^start_own() {/,/^}/p; /^end_start() {/,/^}/p; /^stop_one() {/,/^}/p; /^stop_here() {/,/^}/p; /^claim() {/,/^}/p' "$here/dev.sh"
  echo 'case $3 in stop) stop_here web-mine ;; *) claim web mine; stop_one web-mine; echo "$$" >"$W/$3.builds"; bash -c "until [ -e \"$W/$3.built\" ]; do sleep 0.1; done"; [ "$3" != fails ] || exit 1; start_own web-mine sleep "$4" ;; esac'; } >"$T/starts.sh"
starts() { bash "$T/starts.sh" "$W" "$here/../../.." "$1" "300.$$" >>"$W/out" 2>&1; }
runs() { kill -0 "$1" 2>/dev/null; }
# A start in the background, `start` its process, until it builds or has ended without. What the one before it wrote
# goes first: read as this one's, it would have the stop come before this start has begun. No clock: on a busy
# machine a start takes seconds to get there.
start_building() {
  rm -f "$W/$1.built" "$W/$1.builds"; starts "$1" & start=$!; made+=("$start"); disown
  until [ -s "$W/$1.builds" ] || ! runs "$start"; do sleep 0.1; done
}
start_over() { while runs "$start"; do sleep 0.1; done; } # all that start does is done
serving() { "$real_ps" -ax -o args= | grep -cx "sleep 300.$$"; } # the servers of these starts, by a number no other has
server() { cat "$W/run/web-mine.pid" 2>/dev/null; }
is_up() { until [ "$(serving)" != 0 ] || ! runs "$(server)"; do sleep 0.1; done; } # the server that was started, or it has ended
touch "$W/first.built"; starts first; is_up
is "a start leaves one server, and no start under way" "$(serving) $(ls "$W/run" | grep -c starting)" "1 0"
starts stop
is "which its stop ends" "$(serving)" 0
start_building first; building=$(cat "$W/first.builds"); inner=$("$real_pgrep" -P "$building")
starts stop
is "a stop while it builds ends the build, with what it runs" "${building:+built} ${inner:+ran}$(runs "$building" && echo ", builds"; runs "$inner" && echo ", runs")" "built ran"
touch "$W/first.built"; start_over
is "so that no server comes up after it" "$(serving) $(server)" "0 "
start_building first
touch "$W/second.built"; starts second; second=$(server); touch "$W/first.built"; start_over; is_up
is "a later start takes the place of one that builds" "$(serving) $(server)" "1 $second"
touch "$W/fails.built"; starts fails
is "one whose build fails leaves none" "$(serving)" 0
starts second; starts stop
is "and after a failed one and another, the stop leaves none" "$(serving) $(ls "$W/run" | grep -c '^web-')" "0 0"
echo "$$ Thu Jan 1 00:00:00 1970" >"$W/run/web-mine.starting"; starts stop
is "another process with the number of a start is left alone" "$(kill -0 $$ && echo runs; ls "$W/run" | grep -c starting)" "$(printf 'runs\n0')"

# --- dev.sh web-here, web-build-here: the last line says that the server is up, or why there is none
mkdir -p "$T/up"
{ echo 'RUN=$1; LOGS=$1; REPO='"'$here/../../..'"; sed -n '/^say_up() {/,/^}/p' "$here/dev.sh"; echo 'say_up web-mine "$2"'; } >"$T/up.sh"
up_port=$(perl -MIO::Socket::INET -e 'print IO::Socket::INET->new(LocalAddr => "127.0.0.1", Listen => 1)->sockport')
bash -c 'sleep 1; exec perl -MIO::Socket::INET -e '"'"'my $s = IO::Socket::INET->new(LocalAddr => "127.0.0.1", LocalPort => shift, Listen => 5, ReuseAddr => 1); sleep 300'"'"' "$1"' _ "$up_port" & made+=($!); echo $! >"$T/up/web-mine.pid"; disown
is "a web server that answers is said to be up" "$(bash "$T/up.sh" "$T/up" "$up_port" 2>&1)" "web-mine: up at http://localhost:$up_port"
(exit 0) & echo $! >"$T/up/web-mine.pid"; wait $!
is "one that ended is not" "$(bash "$T/up.sh" "$T/up" 1 2>&1; echo $?)" "$(printf 'web-mine: ended as it started: %s/web-mine.log\n1' "$T/up")"

# --- pull-main.sh: the checkout at once, what the shared servers serve after it; merge-pr.sh passes that on
# A repository of its own with the scripts, a "web" that runs from its tree, Metro's real door with Metros behind it that
# answer with the app they were started with, and stand-ins that write what was started.
P=$T/pull; mkdir -p "$P/bin" "$P/main/tools/agent/machine" "$P/main/packages/api/src/gen" "$P/main/proto" "$P/main/apps/mobile" "$P/main/apps/web"
cp "$here/../pull-main.sh" "$P/main/tools/agent/"; cp "$here"/{emulators,machine,served,debug-build,own-start}.sh "$here/metro-door.mjs" "$P/main/tools/agent/machine/"
mkdir "$P/main/tools/dev"; cp "$here/../../dev/detached" "$P/main/tools/dev/"
cat >"$P/main/tools/agent/machine/dev.sh" <<K
#!/bin/bash
[ "\$1" != metro-at ] || exec node "$P/metro.mjs" "\$2" "\$3"
[ "\$1" != api ] || { echo api >>"$P/started"; exit; }
here=\$(dirname "\$0"); . "\$here/machine.sh"; . "\$here/served.sh"
repo=\$(main_checkout "\$here"); serve_commit "\$1" "\$repo" "\$(commit_to_serve "\$repo")" || exit
echo "\$1" >>"$P/started"; tree=\$(served_tree "\$1"); git -C "\$tree" rev-parse HEAD >"$D/run/\$1.of"
[ "\$1" = web ] || echo "\$(cat "$D/run/metro.of") \$tree" >"$D/run/metro.next"
K
cat >"$P/metro.mjs" <<'K'
import { readFileSync } from "node:fs";
import http from "node:http";
const app = readFileSync(`${process.argv[2]}/apps/mobile/a`, "utf8").trim();
if (app === "broken") process.exit(1);
http.createServer((request, answer) => {
  if (request.url === "/") answer.end(JSON.stringify({ launchAsset: { url: "http://localhost:1/app?whole" } }));
  else setTimeout(() => answer.end(app), request.url === "/slow" ? 2000 : 0);
}).on("upgrade", (_, line) => line.write(`HTTP/1.1 101 Switching Protocols\r\nConnection: Upgrade\r\nUpgrade: websocket\r\n\r\n${app}\n`))
  .listen(process.argv[3], "127.0.0.1");
K
printf '#!/bin/bash\ncase "$*" in *generate*) mkdir -p packages/api/src/gen; echo "export const API_VERSION = \\"$(cat proto/VERSION)\\";" >packages/api/src/gen/version.ts ;; *) mkdir -p node_modules ;; esac\n' >"$P/bin/pnpm"
chmod +x "$P/bin/pnpm" "$P/main/tools/agent/machine/dev.sh"
as_test() { git -c user.name=t -c user.email=t@tokuly.test -c commit.gpgsign=false "$@"; }
(cd "$P/main" && echo 1.0 >proto/VERSION && touch pnpm-lock.yaml && echo one | tee apps/mobile/a >apps/web/a && printf 'node_modules\nsrc/gen\n' >.gitignore &&
  git init -q -b main && git add . && as_test commit -qm one && git clone -q --bare . "$P/origin.git" &&
  git remote add origin "$P/origin.git" && git fetch -q && git branch -q -u origin/main && git clone -q "$P/origin.git" "$P/other")
arrives() { (cd "$P/other" && echo "$2" >"$1" && git add . && as_test commit -qm "$1" && git push -q); }
pull() { PATH=$P/bin:$PATH TOKULY_EMULATORS=1 bash "$P/main/tools/agent/pull-main.sh" "$@" 2>&1 >/dev/null; }
started() { [ ! -e "$P/started" ] || tr '\n' ' ' <"$P/started"; rm -f "$P/started"; }
served() { echo "$(cat "$P/main/apps/$1/a") $(cat "$D/wt/shared-$2/apps/$1/a")"; } # in the checkout, in what is served
flow_holds() { bash -c 'exec 7>"$1"; flock 7; exec sleep 300' _ "$D/run/emulator.lock" & flow=$!; made+=("$flow"); disown; within 5 sh -c "! flock -n '$D/run/emulator.lock' true"; }
flow_ends() { kill "$flow"; within 5 flock -n "$D/run/emulator.lock" true; }
metro_port=$(perl -MIO::Socket::INET -e 'for (1..50) { my @s = IO::Socket::INET->new(LocalAddr => "127.0.0.1", Listen => 1) or next; my $p = $s[0]->sockport; push @s, map { IO::Socket::INET->new(LocalAddr => "127.0.0.1", LocalPort => $p + $_, Listen => 1) or () } 1, 2; if (@s == 3) { print $p; exit } }')
metro() { curl -s -m 20 "http://127.0.0.1:$metro_port$1"; }
metro_line() { # a line an app keeps open to Metro: what is said on it, and that it ends
  perl -MIO::Socket::INET -e '$s = IO::Socket::INET->new(PeerAddr => "127.0.0.1", PeerPort => shift); print $s "GET /line HTTP/1.1\r\nHost: x\r\nConnection: Upgrade\r\nUpgrade: websocket\r\n\r\n"; while (<$s>) { print if /^\w+$/ } print "over\n"' "$metro_port"
}
serves() { [ "$(metro /app)" = "$1" ] && [ ! -e "$D/run/metro.turn" ]; }
export -f serves metro; export metro_port D
echo P_WEB=53999 >"$D/ports.env" # nobody's: what is open on the real one is not this test's
is "a machine without the servers gets no trees for them" "$(pull >/dev/null; ls -d "$D"/wt/shared-* 2>/dev/null; started)" ""
# Two that an older dev.sh started, from the main checkout.
for server in metro web; do (cd "$P/main" && exec sleep 300) & made+=($!); echo $! >"$D/run/$server.pid"; disown; done
flow_holds
is "a server that runs from the main checkout waits for the flow too" "$(pull | grep -c '^not pulled: the shared'; started)" 2
flow_ends
is "and starts again from its own tree" "$(pull >/dev/null; started; cd "$D/wt" && ls -d shared-*)" "$(printf 'metro web shared-metro\nshared-web')"
(cd "$D/wt/shared-web" && exec sleep 300) & made+=($!); echo $! >"$D/run/web.pid"; disown
TOKULY_DEV_HOME=$D TOKULY_METRO_PORT=$metro_port "$P/main/tools/agent/machine/metro-door.mjs" >"$P/door.log" 2>&1 & door=$!; made+=("$door"); disown; echo "$door" >"$D/run/metro.pid"
is "Metro's door is open once a Metro is behind it" "$(within 20 bash -c 'serves one' && metro /app)" one
is "one that brings nothing starts nothing" "$(pull; started; ls "$D/run/serve-later" 2>/dev/null)" ""
arrives apps/mobile/a two
flow_holds
(metro /slow >"$P/slow") & made+=($!); (metro_line >"$P/line") & made+=($!)
(while [ ! -e "$P/enough" ]; do metro /app >>"$P/answers" || echo none >>"$P/answers"; echo >>"$P/answers"; sleep 0.1; done) & made+=($!); disown
sleep 0.5
is "under a flow the checkout moves, and Metro by a turn, which is said" "$(pull | grep '^not pulled' | sed -E 's/serves .*: /serves: /; s/first;.*/first/')" "not pulled: the shared Metro still serves: the new one makes the app's bundle first"
is "the new one takes over while the flow runs, from the other tree" "$(within 20 bash -c 'serves two'; metro /app; echo " $(served mobile metro-2) $(started)")" "two two two "
touch "$P/enough"; sleep 0.3
is "at no moment is there none" "$(sort -u "$P/answers" | grep . | tr '\n' ' ')" "one two "
is "the old one answers what it was asked, ends the app's lines and is gone" "$(cat "$P/slow"; echo; cat "$P/line"; "$here/../../dev/port-open" $((metro_port + 1)) || echo gone)" "$(printf 'one\none\nover\ngone')"
is "keepalive has nothing left to do then" "$(pull --later; ls "$D/run/serve-later" 2>/dev/null)" ""
arrives apps/web/a three
is "the web, which only takes new files over, does not wait for the flow" "$(pull >/dev/null; echo "$(served web web) $(started)")" "three three "
arrives apps/mobile/a broken; pull >/dev/null; within 20 bash -c '[ ! -e "$D/run/metro.turn" ]'
is "a Metro that does not start is said once, and the one before it goes on" \
  "$(pull --later | grep -c 'FAIL the Metro'; pull --later | grep -c FAIL; metro /app)" "$(printf '1\n0\ntwo')"
rm "$D/run/serve-later"; arrives apps/mobile/a four; pull >/dev/null
is "and the next one that does takes over" "$(within 20 bash -c 'serves four'; metro /app)" four
# The three as one: main raises the API's version, whose build is a stand-in that says it was asked for.
made() { made_of=$(git -C "$P/origin.git" rev-parse main) && mkdir -p "$D/target/main/debug" && echo "$1" >"$D/target/main/debug/tokuly.$2"; }
api() { cat "$D/target/main/debug/tokuly"; }
printf '#!/bin/bash\necho asked >>"%s/asked"\n' "$P" >"$P/main/tools/agent/machine/dev-api-build.sh"; chmod +x "$P/main/tools/agent/machine/dev-api-build.sh"
made "first API" now; mv "$D/target/main/debug/tokuly.now" "$D/target/main/debug/tokuly"; echo "$made_of" >"$D/run/dev-api.sha"
arrives apps/web/a before; arrives proto/VERSION 1.1; arrives apps/web/a after
is "the web stops before the version that the API in place does not have, and the API is asked for" \
  "$(pull | sed -nE 's/^not pulled: the shared web and Metro stay at .* (until.*) is built.*/\1/p'; served web web; within 5 test -s "$P/asked"; cat "$P/asked")" "$(printf 'until the API of version 1.1\nafter before\nasked')"
is "once for a commit of main" "$(pull >/dev/null; sleep 0.5; cat "$P/asked")" asked
is "keepalive does not take the web further" "$(echo "1 0" >"$D/run/serve-later"; pull --later; served web web)" "after before"
made "second API" next; echo "$made_of" >"$D/run/dev-api.next"
is "an API that the running web works with is put in place under a flow, and the web follows" \
  "$(pull >/dev/null; api; served web web; started)" "$(printf 'second API\nafter after\napi ')"
within 20 bash -c '[ ! -e "$D/run/metro.turn" ]'; pull --later
is "nothing is left then" "$(ls "$D/run/serve-later" "$D/run/dev-api.next" 2>/dev/null)" ""
arrives proto/VERSION 2.0; arrives apps/web/a major; arrives apps/mobile/a major
made "third API" next; echo "$made_of" >"$D/run/dev-api.next"
is "one that refuses the running web waits for the flow, and the web and Metro with it" \
  "$(pull | grep -c '^not pulled: the shared API of .* is built, and waits'; api; served web web; metro /app; echo; started)" "$(printf '1\nsecond API\nmajor after\nfour')"
flow_ends
is "then all three move in one go" "$(pull --later >/dev/null; api; served web web; metro /app; echo; started)" "$(printf 'third API\nmajor major\nmajor\napi ')"
{ echo 'set -euo pipefail'; sed -n '/^pull_checkout() /p' "$here/../merge-pr.sh"; echo 'arrives; pull_checkout; echo on'; } >"$T/merged.sh"
export -f arrives as_test; export P
flow_holds
is "the merge passes on what stays behind" \
  "$(PATH=$P/bin:$PATH TOKULY_EMULATORS=1 here=$P/main/tools/agent bash -c "$(sed 's/^arrives;/arrives proto\/VERSION 3.0;/' "$T/merged.sh")" 2>&1 | sed -E 's/ at [0-9a-f]{8} / at … /; s/ is built: .*/ is built/')" \
  "$(printf 'not pulled: the shared web and Metro stay at … until the API of version 3.0 is built\non')"
made "fourth API" next; echo "$made_of" >"$D/run/dev-api.next"; flow_ends; pull >/dev/null; started >/dev/null; flow_holds
is "Metro has the API of the new version" "$(cat "$(cat "$D/run/metro.tree")/packages/api/src/gen/version.ts")" 'export const API_VERSION = "3.0";'
arrives pnpm-lock.yaml four
is "a new lockfile waits with the web alone, since the app reaches the API through it" "$(pull | grep -c '^not pulled: the shared web'; started; within 20 bash -c '[ ! -e "$D/run/metro.turn" ]'; cat "$(cat "$D/run/metro.tree")/pnpm-lock.yaml")" "$(printf '1\nfour')"
echo "$(($(date +%s) - 700)) 0" >"$D/run/serve-later"
(PATH=$P/bin:$PATH TOKULY_EMULATORS=1 bash "$P/main/tools/agent/pull-main.sh" --later >/dev/null 2>&1) & made+=($!); disown
sleep 1; flow_ends
is "after ten minutes it waits in line for the emulators" "$(within 20 sh -c "[ ! -e '$D/run/serve-later' ]" && started)" "web "
arrives apps/mobile/a five
behind() { (. "$here/served.sh"; served_behind "$P/main" && echo behind); }
is "keepalive sees what a pull by hand, or an older script's, left behind" "$(behind; git -C "$P/main" pull -q; behind; pull --later >/dev/null; within 20 bash -c 'serves five'; behind; metro /app)" "$(printf 'behind\nfive')"
arrives apps/web/a six; pull >/dev/null; started >/dev/null; echo 'gone wrong' >"$D/wt/shared-web/node_modules/.made-from"
mv "$P/bin/pnpm" "$P/bin/pnpm.works"; printf '#!/bin/bash\nexit 1\n' >"$P/bin/pnpm"; chmod +x "$P/bin/pnpm"
is "a step that fails is said, and tried again after five minutes" \
  "$(pull 2>&1 | grep -c 'FAIL pnpm install'; pull --later | grep -c FAIL)" "$(printf '1\n0')"
kill "$door"; within 10 sh -c "! kill -0 $door 2>/dev/null"
rm "$D"/run/metro.* "$D"/run/web.* "$D"/run/dev-api* "$D/run/serve-later" "$D/ports.env"

# --- debug-build.sh: the checkout and the build under one lock
cat >"$P/bin/pnpm" <<'K'
#!/bin/bash
[ "$2 $3" = "expo prebuild" ] || exit 0
mkdir -p android; printf '#!/bin/bash\necho "$1 $2" >>"$P/builds"; sleep 1; mkdir -p app/build/outputs/apk/debug; cat ../a >app/build/outputs/apk/debug/app-debug.apk\n' >android/gradlew
chmod +x android/gradlew
K
printf '#!/bin/bash\necho true\n' >"$P/main/tools/agent/android.sh"; chmod +x "$P/main/tools/agent/android.sh"
debug_build() { PATH=$P/bin:$PATH TOKULY_DEV_HOME=$D bash "$P/main/tools/agent/machine/debug-build.sh" "$@" 2>&1; }
apks() { (cd "$D/android/builds" && for apk in *; do echo "$apk $(cat "$apk")"; done); }
commit() { git -C "$P/origin.git" rev-parse --short=8 main; }
mkdir -p "$D/android/builds"; echo old >"$D/android/builds/tokuly-debug-00000000.apk"
is "it returns at once, and says where the result is" "$(debug_build | grep -c "is being built.*--wait.*$D/logs/debug-build.log")" 1
within 10 test -s "$P/builds"; arrives apps/mobile/a seven
debug_build >/dev/null
is "a second build waits for the first, whose checkout stands, and then builds main; --wait waits for both" \
  "$(debug_build --wait | sed 's|: /.*/|: |'; apks; wc -l <"$P/builds" | tr -d ' ')" \
  "$(printf 'debug-build: tokuly-debug-%s.apk\ntokuly-debug-%s.apk seven\n2' "$(commit)" "$(commit)")"
is "one that is there is not built again, unless asked" "$(debug_build | grep -c 'is there'; debug_build --force >/dev/null; debug_build --wait >/dev/null; wc -l <"$P/builds" | tr -d ' ')" "$(printf '1\n3')"
printf '#!/bin/bash\nexit 3\n' >"$P/bin/pnpm"
is "one that fails says so" "$(debug_build --force >/dev/null; debug_build --wait; echo $?)" "$(printf 'debug-build: FAILED, exit 3\n1')"
is "for this machine's processor alone" "$(sort -u "$P/builds" | grep -cE '^assembleDebug -PreactNativeArchitectures=(arm64-v8a|x86_64)$')" 1

# --- own-start.sh: what an agent has started outlives the agent, whose every process is ended as T3 Code does it:
# whatever was seen below its command line once a second, and what carries the command line's own mark
mkdir -p "$D/logs"
cat >"$T/keepalive.sh" <<K
exec 9>"$D/run/keepalive.lock"; flock 9
RUN=$D/run LOGS=$D/logs DETACHED=$here/../../dev/detached
. "$here/own-start.sh"; DRY=
$(grep 'starter) &' "$here/keepalive.sh")
wait
K
# On macOS as one whose desktop session has ended since, by a logout: nothing of the session can be asked there.
logged_out=()
if [ "$(uname)" = Darwin ]; then
  cat >"$T/logged-out.c" <<'C'
#include <mach/mach.h>
#include <unistd.h>
int main(int n, char **a) { task_set_bootstrap_port(mach_task_self(), MACH_PORT_NULL); execvp(a[1], a + 1); return 127; }
C
  cc -o "$T/logged-out" "$T/logged-out.c"; logged_out=("$T/logged-out")
fi
"$here/../../dev/detached" ${logged_out[@]+"${logged_out[@]}"} bash "$T/keepalive.sh" >/dev/null 2>&1 & door=$!; made+=("$door"); disown
within 5 test -p "$D/run/start/door"
cat >"$T/agent.sh" <<A
. "$here/own-start.sh"; cd "$T/count"
"$here/../../dev/detached" sleep 301 >/dev/null 2>&1 & echo \$! >"$T/shell.pid"
SAID='two
lines' start_outside web-out "$D/logs/web-out.log" bash -c 'echo "\$PWD \$SAID \$1 \${T3CODE_CLAUDE_CLI:-unmarked}"; exec sleep 301' _ 'a  b' >"$T/out.pid"
sleep 300
A
T3CODE_CLAUDE_CLI=mark-$$ bash "$T/agent.sh" & agent=$!; made+=("$agent"); disown
within 15 test -s "$T/out.pid"
below() { local child; for child in $(pgrep -P "$1"); do echo "$child"; below "$child"; done; }
seen=$(below "$agent"); out=$(cat "$T/out.pid"); made+=("$out")
kill -9 "$agent" $seen
is "a server started from the agent's shell ends with it" "$(within 5 sh -c "! kill -0 $(cat "$T/shell.pid") 2>/dev/null" && echo gone)" gone
is "one that keepalive started runs on" "$(kill -0 "$out" && echo runs)" runs
is "in the asker's directory, with its environment but the mark" "$(tr '\n' '|' <"$D/logs/web-out.log")" "$T/count two|lines a  b unmarked|"
is "nothing of the request stays" "$(ls "$D/run/start")" door
kill -9 "$out"
is "one that was killed says so last" "$(within 5 grep -q 'by the signal KILL' "$D/logs/web-out.log" && echo said)" said
ended=$(. "$here/own-start.sh"; start_outside web-ends "$D/logs/web-ends.log" sh -c 'exit 3')
is "one that ended by itself says its code" "$(within 5 grep -q "(pid $ended) is gone: it ended by itself, with the code 3" "$D/logs/web-ends.log" && echo said)" said
# An emulator is everyone's: it outlives the agent that needed it first, by the function that starts it.
sed -n '/^outlives() {/,/^}/p' "$here/../android.sh" >"$T/outlives.sh"
runs=$(SELF=$here/../android.sh; . "$here/own-start.sh"; . "$T/outlives.sh"; outlives emulator-9 "$D/logs/emulator-9.log" sleep 301); made+=("$runs")
is "an emulator is started by keepalive" "$(below "$door" | grep -cx "$runs")" 1
if [ "$(uname)" = Darwin ]; then
  eval "$(grep '^MAC_GPU=' "$here/../android.sh")"
  is "and draws without the GPU where the desktop session has ended" \
    "$("$T/logged-out" bash -c "$MAC_GPU" mac-gpu echo -avd 'a b' -gpu swiftshader_indirect)" "-avd a b -gpu swiftshader_indirect"
  certificates() { (unset SSL_CERT_FILE; [ -z "${1:-}" ] || export SSL_CERT_FILE="$1"; "$T/logged-out" "$here/../../dev/detached" sh -c 'echo "$SSL_CERT_FILE"'); }
  is "a server started there finds the root certificates" "$(grep -q 'BEGIN CERTIFICATE' "$(certificates)" && echo found)" found
  is "in the file it was told, if it was" "$(certificates /own.pem)" /own.pem
fi
# Killed alone, as `--start` ends the one before: what it started runs on and does not hold its lock.
helpers=$(pgrep -P "$door"); kill -9 "$door" $helpers
is "a keepalive that ends leaves its lock to the next, also while what it started runs" \
  "$(within 3 flock -n "$D/run/keepalive.lock" true && kill -0 "$runs" && echo free)" free
is "without keepalive nothing is started" "$(. "$here/own-start.sh"; start_outside web-none "$D/logs/none" true || echo no)" no

# --- keepalive: the idle time of a checkout's server is its process's, not its name's
sed -n -e '/^put() {/p' -e '/^get() {/p' -e '/^stop_idle_extras() {/,/^}/p' "$here/keepalive.sh" >"$T/idle-extras.sh"
is "a server started again under the same name has its own idle time" "$(
  RUN=$D/run LOGS=$D/logs DRY=1 TOKULY_EXTRA_SERVER_IDLE_MIN=1
  . "$T/idle-extras.sh"; context() { :; }; connections_to() { echo 0; }; say() { echo "$1" | cut -d: -f1; }
  looks() { local i; for ((i = 0; i < $1; i++)); do stop_idle_extras; done; }
  vite() { serve web-again bash -c 'sleep 60; : vite dev --port 1'; }
  vite >/dev/null; first=$!; looks 3; kill "$first"
  vite >/dev/null; second=$!; looks 3; echo "3 looks"; looks 1; kill "$second"
)" "$(printf '3 looks\nwould be stopping web-again')"
rm "$D"/run/web-again.*
is "a Metro is stopped once the hold it served is over that long, whoever is still connected to it" "$(
  RUN=$D/run LOGS=$D/logs DRY=1 TOKULY_METRO_IDLE_MIN=1
  . "$T/idle-extras.sh"; context() { :; }; connections_to() { echo 1; }; say() { echo "$1" | cut -d: -f2; }
  looks() { local i; for ((i = 0; i < $1; i++)); do stop_idle_extras; done; }
  serve metro-mine bash -c 'sleep 60; : expo start --port 1 x' >/dev/null; metro=$!
  echo "pid=5 since=a" >"$D/run/emulator-9.lock"; echo "9 pid=5 since=a" >"$D/run/metro-mine.hold"
  bash -c 'exec 7<"$1"; flock 7; exec sleep 60' _ "$D/run/emulator-9.lock" & holds=$!; within 5 sh -c "! flock -n '$D/run/emulator-9.lock' true"
  looks 5; echo "5 looks"; kill "$holds"; within 5 flock -n "$D/run/emulator-9.lock" true; looks 4; kill "$metro"
)" "$(printf '5 looks\n nobody held the emulator it serves for 1 minutes ()')"
rm "$D"/run/metro-mine.* "$D/run/emulator-9.lock"

# --- keepalive: a dry run leaves the lock that others look at, and starts nothing
PATH=$T/bin:$PATH TOKULY_KEEPALIVE_INTERVAL=1 "$here/../../dev/detached" bash "$here/keepalive.sh" --dry-run >"$T/keepalive.log" 2>&1 & dry=$!; made+=("$dry"); disown
within 40 grep -q 'would start the shared servers' "$T/keepalive.log"
is "keepalive says what it would start" "$(grep -c 'would start the shared servers' "$T/keepalive.log")" 1
is "and does not" "$([ -e "$D/logs/process-compose.log" ] || echo none)" none
is "its lock is not keepalive's" "$(flock -n "$D/run/keepalive.lock" echo free)" free
sleep 300 & stopped=$!; made+=("$stopped"); disown; echo "$stopped" >"$D/run/emulator.pid"; sleep 7
echo "2026-01-01 00:00:00 android.sh stop emulator-5554 (its idle rule: nobody held its lock for 20 minutes): pid $stopped , asked by pid 1 (a secret)" >>"$D/logs/kills.log"
kill "$stopped"
within 5 grep -q "emulator (pid $stopped)" "$T/keepalive.log"
is "what a tool stopped did not vanish: the log says who stopped it, and why" \
  "$(sed -n "s/.*emulator (pid $stopped) //p" "$T/keepalive.log")" \
  "was stopped: android.sh stop emulator-5554 (its idle rule: nobody held its lock for 20 minutes)"
rm "$D/run/emulator.pid"
kill "$dry"; within 5 sh -c "! pgrep -g $dry >/dev/null"
is "it leaves nothing behind when it is stopped" "$(pgrep -g "$dry" | wc -l | tr -d ' ')" 0
exit "$failed"
