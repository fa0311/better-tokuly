#!/usr/bin/env bash
# Tests the guards and the gates of this directory, on Linux and macOS, in about half a minute:
#   tools/agent/machine/test.sh
# Everything happens in a home of its own, and the guards see only the processes the test made (`ps` and
# `pgrep` stand-ins on PATH): nothing that runs on the machine is counted, waited for or stopped.
set -u
here=$(cd "$(dirname "$0")" && pwd)
T=$(mktemp -d); T=$(cd "$T" && pwd -P)
export TOKULY_DEV_HOME=$T/home HOME=$T/user
unset CARGO_TARGET_DIR XDG_CONFIG_HOME RUSTC_GATE_BYPASS TSC_GATE_BYPASS DISKGUARD_THRESHOLD_GB DISKGUARD_TARGETS_MAX_GB
D=$TOKULY_DEV_HOME
mkdir -p "$D"/{run/rustc-slots/heavy,run/rustc-slots/normal,run/tsc-slots,libexec,target} "$HOME" "$T/bin" "$T/count"
cp "$here/machine.sh" "$D/libexec/"
made=()
clean_up() { local pid; for pid in ${made[@]+"${made[@]}"}; do kill_tree "$pid"; done; rm -rf "$T"; }
trap clean_up EXIT
. "$here/machine.sh"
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
# Only the processes the test made, for a listing of all; `ps -p` and `pgrep -P` are about one and stay.
cat >"$T/bin/ps" <<P
#!/bin/bash
case " \$* " in *" -p "*) exec $real_ps "\$@" ;; esac
$real_ps "\$@" | awk 'NR==FNR {ok[\$1]=1; next} \$1 in ok' $T/visible -
P
cat >"$T/bin/pgrep" <<P
#!/bin/bash
case " \$* " in *" -P "*) exec $real_pgrep "\$@" ;; esac
exit 1
P
chmod +x "$T/bin/ps" "$T/bin/pgrep"
"$D/bin/postgres" 40 & made+=($!); postgres=$!; disown
"$D/bin/rustc" 40 & made+=($!); older=$!; disown
sleep 1.2
"$D/bin/rustc" 40 & made+=($!); younger=$!; disown
sleep 1.2
# Without a parent: what this shell starts belongs to the agent that runs the test.
stranger=$(cd "$T/elsewhere" && { ./rustc 40 >/dev/null 2>&1 & echo $!; }); made+=("$stranger")
printf '%s\n' "$postgres" "$older" "$younger" "$stranger" >"$T/visible"
guard() { # seconds, arguments…: memguard while memory is as short as can be
  # shellcheck disable=SC2016
  PATH=$T/bin:$PATH TOKULY_MEMGUARD_MB=99999999 TOKULY_MEMGUARD_FLOOR_MB=99999999 TOKULY_MEMGUARD_SWAP_MB=0 \
    timeout "$1" bash "$T/guard/memguard.sh" "${@:2}" 2>&1
}
mkdir "$T/guard"; cp "$here/memguard.sh" "$here/machine.sh" "$T/guard/"
# macOS cannot be made short of memory by a setting: the kernel's word comes from the test.
[ -d /proc/self ] || echo 'memory_level() { echo 4; }' >>"$T/guard/machine.sh"
# On Linux everything is ours, and the youngest is the stranger.
first=$younger; [ -d /proc/self ] && first=$stranger
is "a dry run names the youngest compiler" "$(guard 6 --dry-run | grep -cE "would stop compiler .*rustc.* pid $first\$")" 1
is "and stops nothing" "$(kill -0 "$postgres" && kill -0 "$older" && kill -0 "$younger" && kill -0 "$stranger" && echo all)" all
guard 5 >"$T/guard.log"
is "then it is stopped" "$(kill -0 "$first" 2>/dev/null || echo gone)" gone
is "one in a round" "$(grep -c stopping "$T/guard.log"), $(kill -0 "$older" && echo older runs)" "1, older runs"
[ -d /proc/self ] || is "another project's compiler is left alone" "$(kill -0 "$stranger" && echo runs)" runs
is "a database is left alone" "$(kill -0 "$postgres" && echo runs)" runs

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

# --- diskguard: earlier builds, never the two newest or a fresh one
crate=$D/target/mine/debug/build/tokuly-chat
ago() { date -d "$1 minutes ago" +%Y%m%d%H%M 2>/dev/null || date -v-"$1"M +%Y%m%d%H%M; }
build() { # hash, minutes since it was built, and since it was first built there
  mkdir -p "$crate/$1/out"; head -c 4096 /dev/zero >"$crate/$1/out/libtokuly_chat-0123456789abcdef.rlib"; echo >"$crate/$1/out/small.d"
  touch -t "$(ago "$2")" "$crate/$1/out"; touch -t "$(ago "${3:-$2}")" "$crate/$1"
}
build a 200; build b 100; build c 90; build d 50; build e 3 300; build f 2 400
is "diskguard lists the earlier builds" "$(bash "$here/diskguard.sh" --list-earlier | sed 's|.*/||' | sort | tr '\n' ' ')" "a b c d "
is "and lists without removing" "$(ls "$crate" | wc -l | tr -d ' ')" 6
# Too little room, however much there is: everything old goes, step by step, but not what was built again just now.
sed 's/sleep 60/sleep 1/' "$here/diskguard.sh" >"$T/guard/diskguard.sh"
DISKGUARD_THRESHOLD_GB=99999999 timeout 6 bash "$T/guard/diskguard.sh" --dry-run >"$T/disk.log"
is "without room the older builds would go" "$(sed -n 's|^  .*/tokuly-chat/||p' "$T/disk.log" | sort -u | tr '\n' ' ')" "a b c d "
DISKGUARD_THRESHOLD_GB=99999999 timeout 6 bash "$T/guard/diskguard.sh" >/dev/null
is "and do; what was built again just now stays" "$(ls "$crate" | tr "\n" " ")" "e f "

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

# --- keepalive: a dry run leaves the lock that others look at, and starts nothing
PATH=$T/bin:$PATH TOKULY_KEEPALIVE_INTERVAL=1 "$here/../../dev/detached" bash "$here/keepalive.sh" --dry-run >"$T/keepalive.log" 2>&1 & dry=$!; made+=("$dry"); disown
within 40 grep -q 'would start the shared servers' "$T/keepalive.log"
is "keepalive says what it would start" "$(grep -c 'would start the shared servers' "$T/keepalive.log")" 1
is "and does not" "$([ -e "$D/logs/process-compose.log" ] || echo none)" none
is "its lock is not keepalive's" "$(flock -n "$D/run/keepalive.lock" echo free)" free
kill "$dry"; within 5 sh -c "! pgrep -g $dry >/dev/null"
is "it leaves nothing behind when it is stopped" "$(pgrep -g "$dry" | wc -l | tr -d ' ')" 0
exit "$failed"
