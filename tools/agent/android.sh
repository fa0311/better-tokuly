#!/usr/bin/env bash
# The machine's Android emulators, on Linux (needs /dev/kvm) and on macOS (the
# Hypervisor framework). Same device as CI: API 34, google_apis, Pixel 6, headless; x86_64, or
# arm64-v8a on an ARM processor.
#   android.sh use <command…>   run a command (an APK install, a Maestro run) with an emulator of its own:
#                               any free one of the machine's (ANDROID_SERIAL names it to the command), and
#                               when all are in use the first to become free. Starts it if it is stopped.
#                               Everything the command needs happens inside it: the next `use` may get
#                               another emulator. One that somebody else used before comes with the shared
#                               servers' ports forwarded and no others, and with the newest shared debug build
#                               of the app, in the language, theme and settings machine/emulator-state.sh lists;
#                               what the command changes of them is put back when it ends, or by the next `use`
#                               when it was killed. A build this checkout installed itself stays for its next `use` of
#                               the same emulator, until a newer shared one is made. Stopped with a signal it
#                               stops the command; a flow the command left running ends before the next `use`.
#                               A command that has not called adb or maestro for ten minutes, with no flow running,
#                               is stopped, and the emulator is the next one's: wait for a build before `use`.
#   android.sh use --metro <port> <command…>   the same with a Metro for this checkout's JavaScript on that port, forwarded:
#                               both at once, or it waits and holds neither. One that serves the checkout as it is
#                               goes on; it stays for the next `use` for ten minutes, unless its place is wanted.
#                               Refused where another checkout's server listens there, and it says whose.
#                               `small` and `fold` take it too, beside --language.
#   android.sh use --language <ja-JP> <command…>   the same with the system and its keyboard in that language
#                               (typed text becomes kana); `small` and `fold` take it too
#   android.sh small <command…> the same on a small phone (AVD `tokuly-small`: 320x640 mdpi, the
#                               smallest screen the app is laid out for), in the place of an emulator that
#                               is stopped, or else of one that makes way and comes back after. The app and
#                               its data stay with each AVD, so install the APK inside the command.
#   android.sh fold <command…>  the same on a foldable (AVD `tokuly-fold`, the 7.6" Fold profile), unfolded at
#                               boot; `adb emu fold` / `adb emu unfold` change its posture.
#   android.sh status           every emulator, and who holds it
#   android.sh start [<n>] | stop [<n>]     emulator <n>; `stop` alone: all of them, each once it is free
#   android.sh env | locale <ja-JP|en-US> | shot <file.png>
#                               of the emulator `use` gave, outside of it of the one this checkout used last
#                               (`shot` with a bare name saves into the checkout's scratch.sh folder and prints where)
# adb installs, `adb shell pm`, `adb emu kill` and `maestro test` outside `use` take the lock of the
# emulator they name on their own (machine/emulator-lock, put in place by setup-android.sh).
# `eval "$(android.sh env)"` puts adb, emulator and maestro on PATH, and names the emulator to adb
# (ANDROID_SERIAL): a phone plugged into the machine is never installed to by accident.
# How many emulators there are at most: machine/emulators.sh. Each starts on first need and stops after
# TOKULY_EMULATOR_IDLE_MIN (20) minutes in which nobody held its lock: idle, it still takes memory and CPU.
# Everything lives in the home volume (~/tokuly-dev/android and, when setup-android.sh put them there,
# ~/tokuly-dev/maestro and ~/tokuly-dev/gradle; else ~/.maestro and ~/.gradle), so it survives a
# container recreate.
set -euo pipefail
SELF=$(readlink -f "$0")
# What `use` and `small` run their command through: the accounts its flows make on the shared server go once it is over.
ACCOUNTS=${SELF%/agent/*}/dev/flow-accounts.mjs
D=${TOKULY_DEV_HOME:-$HOME/tokuly-dev}
# shellcheck source=tools/agent/machine/emulators.sh
. "${SELF%/*}/machine/emulators.sh"
# shellcheck source=tools/agent/machine/machine.sh
. "${SELF%/*}/machine/machine.sh"
# shellcheck source=tools/agent/machine/own-start.sh
. "${SELF%/*}/machine/own-start.sh"
A=$D/android
M=$D/maestro; [ -x "$M/bin/maestro" ] || M=$HOME/.maestro
G=$D/gradle; [ -d "$G" ] || G=$HOME/.gradle
export GRADLE_USER_HOME=$G
export ANDROID_HOME=$A ANDROID_SDK_ROOT=$A ANDROID_AVD_HOME=$A/avd JAVA_HOME=$D/jdk/current
PATH=$JAVA_HOME/bin:$A/platform-tools:$A/emulator:$M/bin:$PATH
COUNT=$(emulator_count)
ME=$(git rev-parse --show-toplevel 2>/dev/null || pwd)
mkdir -p "$D/run" "$D/logs"
# From here on everything is about emulator <n>.
on() { # <n>
  N=$1; AVD=$(emulator_avd "$N"); LOCK=$(emulator_lock "$N"); PID=$(emulator_pid "$N")
  LOG=$D/logs/$(emulator_name "$N").log
  ANDROID_SERIAL=emulator-$(emulator_port "$N"); export ANDROID_SERIAL
}
running() { emulator_running "$N"; }
port_open() { "${SELF%/*}/../dev/port-open" "$1"; }
# An emulator's lock, which installs and Maestro runs outside `use` take too (adb and maestro
# are wrapped: machine/emulator-lock). Held already inside `use`: a nested call goes on, on the same
# emulator. A `use` says so (TOKULY_EMULATOR_LOCK=held, TOKULY_EMULATOR=<n>; no number: the first one,
# from an android.sh that knew only that); an older one handed down its locked descriptor instead.
for fd in "/proc/$$/fd"/*; do # none on macOS, where only the variable tells
  [ -e "$fd" ] && [ "$(readlink -f "$fd" 2>/dev/null)" = "$(readlink -f "$(emulator_lock 1)")" ] && export TOKULY_EMULATOR_LOCK=held
done
held() { [ "${TOKULY_EMULATOR_LOCK:-}" = held ]; }
NESTED=false; held && NESTED=true
# The checkout that holds emulator <n>, or held it last.
last_holder() {
  local lock line
  lock=$(emulator_lock "$1")
  line=$(cat "$lock" "$lock.last" 2>/dev/null | head -1)
  line=${line#* worktree=}; echo "${line%% command=*}"
}
# The emulator this checkout used last, else the first.
mine() {
  local n best=
  for n in $(seq "$COUNT"); do
    [ "$(last_holder "$n")" = "$ME" ] || continue
    if [ -z "$best" ] || [ "$(emulator_lock "$n")" -nt "$(emulator_lock "$best")" ]; then best=$n; fi
  done
  echo "${best:-1}"
}
if held; then on "${TOKULY_EMULATOR:-1}"; else on "$(mine)"; fi
# Says who holds the emulator from now on; PREVIOUS is who did before.
sign() {
  PREVIOUS=$(last_holder "$N")
  export TOKULY_EMULATOR_LOCK=held TOKULY_EMULATOR=$N
  printf 'pid=%s since=%s worktree=%s command=%s\n' "$$" "$(date '+%F %T')" "$ME" "android.sh $*" >"$LOCK"
  trap let_go EXIT
  end_flow # of a holder that was killed before it could
}
# The hold ends: whoever reads the lock finds nobody in it.
let_go() { end_flow; rm -f "$LOCK.used"; [ -z "$STATE_IS_KNOWN" ] || known_state en-US || true; cp "$LOCK" "$LOCK.last" && : >"$LOCK"; }
# Puts the emulator into the state every run finds it in (machine/emulator-state.sh). Not once it was
# stopped by the command itself; the next `use` starts it and looks again.
STATE_IS_KNOWN=
state() { adb shell sh -s "$@" <"${SELF%/*}/machine/emulator-state.sh" 2>/dev/null | tr -d '\r'; }
known_state() { # <language>
  running || return 0
  put_right "$1" || return
  STATE_IS_KNOWN=1
}
# Looks again after everything it put back, and once more after a start of the system: what a run is told is what was seen.
put_right() { # <language> [only]
  local said
  for _ in 1 2 3; do
    said=$(state "$@") || { sleep 2; said="it did not answer"; continue; }
    [ -n "$said" ] || return 0
    echo "$ANDROID_SERIAL is as every run finds it, in $1: $(grep -vx language <<<"$said" | paste -sd, - | sed 's/,/, /g')" >&2
    ! grep -qx language <<<"$said" || restart_system || return
  done
  echo "$ANDROID_SERIAL is not in the state every run finds it in, in $1: $(grep -vx language <<<"$said" | paste -sd, -)" >&2
  return 1
}
# The language is read when the system starts. The kernel and adb go on, with every forward.
restart_system() {
  adb shell su 0 setprop sys.boot_completed 0
  adb shell su 0 setprop ctl.restart zygote
  (booted)
}
# Changes the language alone, in the middle of a run.
speak() { # <language>
  put_right "$1" only
}
# Ends the flow that still drives the emulator, by the PID machine/emulator-lock wrote down (with its start,
# since a PID is used again): whoever started it can be gone, stopped in the middle.
end_flow() {
  local pid begun
  read -r pid begun 2>/dev/null <"$LOCK.flow" || return 0
  if [ "$(LC_ALL=C ps -o lstart= -p "$pid" | xargs)" = "$(echo "$begun" | xargs)" ]; then
    echo "$ANDROID_SERIAL: ending the flow that was left running (pid $pid)" >&2
    end "$pid"
  fi
  rm -f "$LOCK.flow"
}
# Stops a process, or with a minus in front a whole process group, and waits until it is gone, ten seconds
# before it is killed.
end() { # <pid | -group>
  local i
  kill -- "$1" 2>/dev/null || return 0
  for i in $(seq 100); do
    kill -0 -- "$1" 2>/dev/null || return 0
    [ "$i" != 99 ] || kill -KILL -- "$1" 2>/dev/null || true
    sleep 0.1
  done
}
# Runs the command of `use` in the place it was called from. A signal to this script ends the command first
# (a shell that waits for a command in the foreground would leave it running), then the hold. All of the command:
# it has a process group of its own, so a script it calls ends too instead of going on with its next flow. What is
# to outlive it leaves the group (tools/dev/detached). At a terminal it stays in the terminal's group, or it could
# not read from it; Ctrl+C reaches all of that one.
run() {
  local pid all watch= status=0
  [ -t 0 ] || set -m
  "$@" <&0 &
  pid=$!
  case $- in *m*) all=-$pid ;; *) all=$pid ;; esac
  set +m
  # shellcheck disable=SC2064 # the PID as it is now
  trap "end $all; exit 143" TERM INT HUP
  if ! $NESTED; then give_back 7>&- 8>&- 9>&- & watch=$!; fi
  wait "$pid" || status=$?
  trap - TERM INT HUP
  # Waited for, or bash says "Terminated" at the end of every run.
  [ -z "$watch" ] || { kill "$watch"; wait "$watch"; } 2>/dev/null || true
  return "$status"
}
# Seconds since the command that holds the emulator last called adb or maestro (machine/emulator-lock); 0 during a flow.
unused_for() {
  local used
  [ ! -e "$LOCK.flow" ] || { echo 0; return; }
  used=$(stat -c %Y "$LOCK.used" 2>/dev/null || stat -f %m "$LOCK.used" 2>/dev/null) || { echo 0; return; }
  echo $(($(date +%s) - used))
}
# Beside the command of `use`: stops this script, and with it the command, once the emulator is held without being used.
give_back() {
  local limit=${TOKULY_EMULATOR_UNUSED_S:-600} unused
  : >"$LOCK.used"
  while kill -0 $$ 2>/dev/null; do
    # Its output elsewhere: it goes on for a moment after this ends, and would keep a pipe of the caller's open.
    sleep "${TOKULY_EMULATOR_LOOK:-15}" >/dev/null 2>&1
    # A flow that has just ended was a use.
    [ ! -e "$LOCK.flow" ] || : >"$LOCK.used"
    unused=$(unused_for)
    [ "$unused" -ge "$limit" ] || continue
    echo "$ANDROID_SERIAL is given back: this command has not called adb or maestro for $((unused / 60)) minutes" >&2
    echo "$(date '+%F %T') android.sh use, $ANDROID_SERIAL given back after $((unused / 60)) minutes without a use: pid $$ , held by $(cat "$LOCK")" >>"$D/logs/kills.log" || true
    kill $$; return
  done
}
# Holds the emulator everything is about.
hold() {
  held && return
  # Opened without truncating: a waiter must not wipe the holder's line.
  exec 9<>"$LOCK"
  flock -n 9 || { echo "$ANDROID_SERIAL in use by another agent; waiting…" >&2; flock 9; }
  sign "$@"
}
# With the Metro this `use` brings along, unless it runs already.
one_more_fits() { ! room_wanted && ROOM_RUNS=$(jobs_running; metro_to_start && echo metro) room_for emulator; }
# Whether somebody stands in the line for a Metro (dev.sh's `extra_server_gate`): with an emulator in hand one would wait behind them.
metro_line() { ! (exec 7>"$D/run/metro-here.lock"; flock -n 7); }
metro_to_start() { [ -n "$METRO" ] && [ -z "$(recorded_pid "metro-$METRO_NAME")" ]; }
# The emulators in the order a command wants them: `ready`, one that runs (this checkout's last one
# first) before one that has to boot; `stopped`, for a phone that needs a boot anyway.
order() { # ready|stopped
  local n own runs='' stops='' foreign=''
  own=$(mine)
  for n in "$own" $(seq "$COUNT"); do
    case " $runs $stops $foreign " in *" $n "*) continue ;; esac
    if emulator_running "$n"; then runs="$runs $n"
    # Somebody's own emulator on its port (Android Studio takes the lowest free one): the last choice.
    elif adb_server && [ "$(adb -s "emulator-$(emulator_port "$n")" get-state 2>/dev/null)" = device ]; then foreign="$foreign $n"
    # Without its virtual device (the number was raised: run setup-android.sh) it is no choice.
    elif [ "$n" = 1 ] || [ -d "$A/avd/$(emulator_avd "$n").avd" ]; then stops="$stops $n"; fi
  done
  # A stopped one of its own has nothing to offer over the lowest.
  # shellcheck disable=SC2086 # a list of numbers
  stops=$(printf '%s\n' $stops | sort -n)
  # While one more has no room, or somebody waits for some, one that runs becomes free sooner than another boots.
  [ "$1" != ready ] || [ -z "$stops" ] || [ -z "$runs" ] || one_more_fits || stops=
  # shellcheck disable=SC2086
  if [ "$1" = stopped ]; then echo $stops $runs $foreign; else echo $runs $stops $foreign; fi
}
# Holds any free emulator. Who finds all in use stands in one line, whose first takes the first to
# become free (a lock can be waited for, any of several cannot).
# Gives up the head of the line for a moment: whoever needs no Metro has no reason to wait for one.
step_aside() { flock -u 8; sleep "${TOKULY_ROOM_LOOK:-5}" 8>&-; flock 8; }
hold_any() { # ready|stopped, what for…
  local want=$1 n said=
  shift
  held && { PREVIOUS=$ME; return; }
  if [ "$COUNT" = 1 ]; then on 1; hold "$@"; return; fi
  exec 8<>"$D/run/emulators.queue"
  # Whoever is choosing has the line for a moment; whoever waits for an emulator keeps it.
  flock -w 2 8 || { said=1; echo "all $COUNT emulators in use by other agents; waiting…" >&2; flock 8; }
  while :; do
    # The first that is let go is not for this one (`stop-when-idle` stops it).
    if emulators_make_way; then
      [ "$said" = way ] || echo "$ROOM_SAYS: the first that is free makes way; waiting…" >&2
      said=way; sleep "${TOKULY_ROOM_LOOK:-5}" 8>&-; continue
    fi
    # An emulator without the memory for its Metro would be held for nothing.
    if metro_to_start && ! room_for metro; then
      [ "$said" = metro ] || echo "$ROOM_SAYS; waiting for both…" >&2
      said=metro; step_aside; continue
    fi
    if metro_to_start && metro_line; then
      [ "$said" = line ] || echo "others wait for a Metro already; waiting for both behind them, without an emulator…" >&2
      said=line; step_aside; continue
    fi
    for n in $(order "$want"); do
      on "$n"
      exec 9<>"$LOCK"
      if flock -n 9; then exec 8>&-; sign "$@"; return; fi
      exec 9>&-
    done
    [ -n "$said" ] || {
      said=1
      if one_more_fits; then echo "all $COUNT emulators in use by other agents; waiting…" >&2
      else echo "every emulator that runs is in use, and ${ROOM_SAYS:-a job waits for memory already}; waiting…" >&2; fi
    }
    sleep 1
  done
}
# Who holds the lock now, or who held it last.
holder() {
  local last=
  [ ! -s "$LOCK.last" ] || last=" (last: $(cat "$LOCK.last"))"
  [ -e "$LOCK" ] || { echo "lock: free$last"; return; }
  # Shared: a look never makes a `use` at the same moment pass the emulator by.
  if (exec 7<"$LOCK"; flock -s -n 7); then echo "lock: free$last"; else echo "lock: held by $(grep . "$LOCK" || echo "a command that is just starting or ending")$([ ! -e "$LOCK.used" ] || echo ", last used $(($(unused_for) / 60)) minutes ago")"; fi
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
# Starts what everyone uses out of reach of the agent that needed it first, whose end takes everything it ever
# started (machine/own-start.sh): an emulator would go in the middle of another agent's flow. Prints the PID.
outlives() { # <name> <log> <command…>
  start_outside "$@" && return
  local log=$2; shift 2
  "${SELF%/*}/../dev/detached" "$@" >"$log" 2>&1 </dev/null 7>&- 8>&- 9>&- &
  echo $!
}
# Runs the command `… -gpu <mode>` with the mode `host` where that works. The Mac lends its GPU to a desktop session only:
# outside of one (over SSH, or after the desktop was logged out) the guest's screen dies in a loop, "EGLContext creation
# failed", and it never boots. Asked by what becomes the emulator: keepalive, which starts it, may be of a session that
# has ended when the shell that asks for it is not.
# shellcheck disable=SC2016
MAC_GPU='[ "$(launchctl managername 2>/dev/null)" != Aqua ] || set -- "${@:1:$#-1}" host; exec "$@"'
boot() { # <avd>
  wait_for_room emulator
  [ -d "$A/avd/$1.avd" ] || { echo "no AVD $1: run tools/agent/machine/setup-android.sh" >&2; exit 1; }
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
  gpu=${TOKULY_EMULATOR_GPU:-$gpu}
  # Both outlive the agent that starts them (the adb server holds everyone's `adb reverse`). The server is
  # run as itself: a client that has to start one first asks a port nobody listens on, and where WSL
  # shares the loopback with Windows ("mirrored" networking) that is not refused but hangs for minutes.
  # ADB_MDNS=0: it would listen on every address for phones that are debugged over Wi-Fi.
  if ! adb_server; then
    ADB_MDNS=${ADB_MDNS:-0} outlives adb "${LOG%/*}/adb.log" adb nodaemon server >"$D/run/adb.pid"
    for _ in $(seq 50); do adb_server && break; sleep 0.2; done
  fi
  # An emulator this script did not start (someone's own) is not ours to use. adb takes a moment to
  # forget the one `halt` stopped.
  local i=0
  while [ "$(adb get-state 2>/dev/null)" = device ]; do
    [ $((i += 1)) -le 10 ] || { echo "an emulator this script did not start already runs as $ANDROID_SERIAL: stop it first" >&2; exit 1; }
    sleep 1
  done
  # It listens on this machine's loopback by itself: the console and adb's port (-port), gRPC, the radio's. The UDP
  # ports it has open on every address now and then are the guest's own questions on their way out (names, QUIC): its
  # network has no setting for their address, and none of them is a service.
  local drawn=()
  [ "$(uname)" != Darwin ] || [ -n "${TOKULY_EMULATOR_GPU:-}" ] || drawn=(bash -c "$MAC_GPU" mac-gpu)
  outlives "$(emulator_name "$N")" "$LOG" ${drawn[@]+"${drawn[@]}"} emulator -avd "$1" -port "$(emulator_port "$N")" -no-window -no-audio \
    -no-boot-anim -camera-front emulated -camera-back emulated -no-snapshot-save -gpu "$gpu" >"$PID"
  watch_idle
  booted || exit 1
  reserve_ports
  settle; echo "$ANDROID_SERIAL ready ($1)"
}
# Waits until Android is up, five minutes at most: `adb wait-for-device` waits for ever for an emulator
# that died, and keeps its lock. `adb shell` without a device fails at once.
booted() {
  for _ in $(seq 1 100); do
    [ "$(adb shell getprop sys.boot_completed 2>/dev/null | tr -d '\r')" = 1 ] && return
    kill -0 "$(cat "$PID")" 2>/dev/null || { echo "$ANDROID_SERIAL ended while it was starting; see $LOG" >&2; return 1; }
    sleep 3
  done
  echo "$ANDROID_SERIAL did not finish starting in five minutes; see $LOG" >&2; return 1
}
# A running emulator is lost to adb for some seconds while another one starts, and every adb command fails at
# once then: a command starts when it answers again (`maestro` waits the same way: machine/emulator-lock).
answers() {
  perl -e 'alarm shift; exec @ARGV or exit 127' 20 adb wait-for-device && return
  echo "$ANDROID_SERIAL runs, but has not answered adb for 20 seconds; see $LOG" >&2; exit 1
}
halt() { # [which rule stops it, when nobody asked]
  if running; then
    echo "$(date '+%F %T') android.sh stop $ANDROID_SERIAL${1:+ ($1)}: pid $(cat "$PID") , asked by pid $PPID ($(ps -o args= -p "$PPID" 2>/dev/null | cut -c1-100))" |
      tee -a "$D/logs/kills.log" >>"$LOG"
    adb emu kill >/dev/null 2>&1 || kill "$(cat "$PID")"
    while kill -0 "$(cat "$PID")" 2>/dev/null; do sleep 1; done
  fi
  rm -f "$PID"
}
# The numbers of the emulators that were started, also of those above a number that was lowered since.
started() {
  local file
  for file in "$D"/run/emulator*.pid; do
    case "${file##*/}" in
      emulator.pid) echo 1 ;;
      emulator-*[0-9].pid) file=${file##*/emulator-}; echo "${file%.pid}" ;;
    esac
  done
}
# One process per running emulator stops it once nobody has held its lock for a while; it ends with
# the emulator. Started at boot, and by `use` for one that runs without. It runs from the main checkout (the
# first of `git worktree list`): the work tree that needed the emulator is often removed before it is idle.
watch_idle() {
  local tools
  (exec 6<>"$PID.watch"; flock -s -n 6) || return 0
  tools=$(git -C "${SELF%/*}" worktree list --porcelain 2>/dev/null | sed -n '1s/^worktree //p' || true)/tools
  [ -x "$tools/agent/android.sh" ] && [ -x "$tools/dev/detached" ] || tools=${SELF%/agent/*}
  # The locks are let go in a step of their own: with `exec <command> 9>&-` bash 3.2 hands a copy down.
  (exec 7>&- 8>&- 9>&- && cd / && outlives "idle-$N" /dev/null \
    sh -c 'exec "$1" stop-when-idle "$2" >>"$3" 2>&1' _ "$tools/agent/android.sh" "$N" "$D/logs/emulator-idle.log" >/dev/null)
}
stop_when_idle() {
  local limit=$((${TOKULY_EMULATOR_IDLE_MIN:-20} * 60)) idle=0 look=${TOKULY_EMULATOR_LOOK:-15} seen='' now why
  exec 6<>"$PID.watch"; flock -n 6 || return 0
  exec 9<>"$LOCK"
  while running; do
    # Without the locks: killed in the middle, the watcher takes its own with it, and the next `use` starts another.
    sleep "$look" 6>&- 9>&-
    # A hold that came and went between two looks left its line.
    now=$(cat "$LOCK"; stat -c %Y "$LOCK" 2>/dev/null || stat -f %m "$LOCK")
    if [ "$now" != "$seen" ]; then seen=$now idle=0; continue; fi
    if ! flock -s -n 9; then idle=0; continue; fi
    flock -u 9
    idle=$((idle + look))
    # Somebody waits for the memory of one: it goes at the first look that finds nobody holding it.
    [ "$idle" -ge "$limit" ] || room_wanted || continue
    flock -n 9 || { idle=0; continue; }
    why="nobody held its lock for $((idle / 60)) minutes$([ "$idle" -ge "$limit" ] || echo ", and a job waits for its memory")"
    echo "$(date '+%F %T') stopping $ANDROID_SERIAL: $why"
    halt "its idle rule: $why"
  done
}
# The ports of the shared servers that are the same on every machine; the web's is `P_WEB`.
FORWARDED="58082 9000 7880 8888 8889 58085"
# Android gives a connection that goes out a port of its own from 32768 to 60999, and the forwards of `prepare` are
# among them: these are kept free from the boot on, so no app has one by chance.
reserve_ports() {
  # shellcheck disable=SC1091
  [ ! -f "$D/ports.env" ] || . "$D/ports.env"
  local ports="${P_WEB:-53000} $FORWARDED"
  adb shell su 0 sysctl -w "net.ipv4.ip_local_reserved_ports=${ports// /,}" >/dev/null ||
    echo "$ANDROID_SERIAL does not keep the ports of the shared servers free; going on" >&2
}
# Why a port could not be forwarded, by whose connection has it on the emulator, and how to go on.
cannot_forward() { # <port> <what adb said>
  local uid app
  uid=$(adb shell "cat /proc/net/tcp /proc/net/tcp6" | tr -d '\r' |
    awk -v port=":$(printf %04X "$1")" '$2 ~ port "$" { print $4 == "06" ? "closing" : $8; exit }')
  echo "$ANDROID_SERIAL: port $1 cannot be forwarded: $2"
  case "$uid" in
    '') ;;
    closing) echo "a connection that is closing still has it: it is free in a minute, then run this again" ;;
    *)
      app=$(adb shell pm list packages --uid "$uid" | tr -d '\r' | sed -n '1s/^package:\([^ ]*\).*/\1/p')
      echo "${app:-user $uid} has it on the emulator. Stop that app, wait a minute and run this again:"
      echo "  $ANDROID_HOME/platform-tools/adb.real -s $ANDROID_SERIAL shell am force-stop ${app:-<app>}"
      ;;
  esac
}
# What `use` promises of an emulator: the ports of the shared servers (tools/dev/infra.sh,
# machine/dev.sh) forwarded and no others, when somebody else had it before or it has just booted, and
# the app. A `use` inside another changes nothing: the app may be in the middle of a flow.
# Never a port nobody listens on: adb waits for the connection, and where that is not refused but hangs
# (WSL's mirrored networking) it answers no agent of the machine meanwhile. A server that has stopped
# since loses its forward here; a shared one that is up again gets it back.
prepare() {
  local port forwards from to said
  $NESTED && return
  if [ "$PREVIOUS" != "$ME" ] || [ -z "$(adb reverse --list 2>/dev/null)" ]; then
    adb reverse --remove-all
  fi
  # shellcheck disable=SC1091
  [ ! -f "$D/ports.env" ] || . "$D/ports.env"
  # Maestro hands its flows what begins with MAESTRO_: where this machine's mail is read.
  export MAESTRO_MAILPIT="http://127.0.0.1:${P_MAILPIT:-8025}"
  forwards=$(adb reverse --list 2>/dev/null | tr -d '\r')
  while read -r _ from to; do
    case "$to" in tcp:*) port_open "${to#tcp:}" || adb reverse --remove "$from" ;; esac
  done <<<"$forwards"
  for port in "${P_WEB:-53000}" $FORWARDED; do
    [[ $forwards != *" tcp:$port "* ]] && port_open "$port" || continue
    said=$(adb reverse "tcp:$port" "tcp:$port" 2>&1 >/dev/null) || { cannot_forward "$port" "$said" >&2; exit 1; }
  done
  install_newest
}
# Installs the newest shared debug build unless the emulator has it: the app's native code has to be at
# least as new as the JavaScript Metro serves. What this checkout installed itself since that build was
# made stays; what somebody else left does not.
install_newest() {
  local apk path
  # shellcheck disable=SC2012 # names of our own
  apk=$(ls -t "$A"/builds/tokuly-debug-*.apk 2>/dev/null | head -1)
  [ -n "$apk" ] || return 0
  path=$(adb shell pm path app.tokuly.mobile 2>/dev/null | tr -d '\r' | sed -n '1s/^package://p') || true
  if [ -n "$path" ]; then
    if [ "$PREVIOUS" = "$ME" ]; then
      [ "$(adb shell stat -c %Y "$path" | tr -d '\r')" -lt "$(stat -c %Y "$apk" 2>/dev/null || stat -f %m "$apk")" ] || return 0
    fi
    [ "$(adb shell "cksum <$path" | tr -d '\r' | cut -d' ' -f1,2)" != "$(cksum <"$apk" | cut -d' ' -f1,2)" ] || return 0
  fi
  echo "$ANDROID_SERIAL: installing ${apk##*/} over ${path:-no app}" >&2
  # One signed with another key, a release build, has to go first.
  adb install -r -d "$apk" >/dev/null 2>&1 || { adb uninstall app.tokuly.mobile >/dev/null 2>&1 || true; adb install "$apk" >/dev/null; }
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
# The language and the Metro a run asks for, and how many words that took.
METRO='' METRO_NAME=
asks_for() {
  LANGUAGE=en-US TAKEN=0
  while :; do
    case "${1:-}" in
      --language) LANGUAGE=${2:?a language, such as ja-JP} ;;
      --metro) METRO=${2:?a port} METRO_NAME=$("${SELF%/*}/scratch.sh" name) ;;
      *) break ;;
    esac
    shift 2; TAKEN=$((TAKEN + 2))
  done
  # Said now, and not after the wait.
  [ -z "$METRO" ] || "${SELF%/*}/machine/dev.sh" metro-fits "$METRO"
}
# The Metro of this `use`, at a port of the emulator like the shared servers'.
bring_metro() {
  [ -n "$METRO" ] || return 0
  "${SELF%/*}/machine/dev.sh" metro-here "$METRO_NAME" "$METRO" --keep 7>&- 8>&- 9>&-
  for _ in $(seq 120); do ! port_open "$METRO" || break; sleep 0.5; done
  port_open "$METRO" || { echo "nothing answers at :$METRO a minute after its Metro was started: $D/logs/metro-$METRO_NAME.log" >&2; exit 1; }
  adb reverse "tcp:$METRO" "tcp:$METRO" >/dev/null
}
case "${1:-status}" in
  env)
    printf 'export ANDROID_HOME=%s ANDROID_SDK_ROOT=%s ANDROID_AVD_HOME=%s/avd JAVA_HOME=%s\n' "$A" "$A" "$A" "$JAVA_HOME"
    printf 'export ANDROID_SERIAL=%s GRADLE_USER_HOME=%s\n' "$ANDROID_SERIAL" "$G"
    printf 'export PATH=%s/bin:%s/platform-tools:%s/emulator:%s/bin:$PATH\n' "$JAVA_HOME" "$A" "$A" "$M" ;;
  start)
    [ -z "${2:-}" ] || held || on "$2"
    if running; then echo "$ANDROID_SERIAL already running (pid $(cat "$PID"))"; exit 0; fi
    hold "$@"
    running || boot "$AVD" ;;
  stop)
    if held; then halt
    else
      # In processes of their own: each holds one lock, for as long as its stop takes.
      for n in ${2:-$(started)}; do
        (on "$n"; hold "$@"; halt)
      done
    fi
    echo stopped ;;
  stop-when-idle)
    on "${2:?number}"; export TOKULY_EMULATOR_LOCK=held TOKULY_EMULATOR=$N
    stop_when_idle ;;
  status)
    for n in $(seq "$COUNT"); do
      on "$n"
      if running; then echo "$ANDROID_SERIAL ($AVD): running (pid $(cat "$PID"), $(adb get-state 2>/dev/null || echo 'not answering'))"
      elif [ -d "$A/avd/$AVD.avd" ]; then echo "$ANDROID_SERIAL ($AVD): stopped"
      else echo "$ANDROID_SERIAL ($AVD): no virtual device, run tools/agent/machine/setup-android.sh"; fi
      holder | sed 's/^/  /'
    done ;;
  locale)
    # Within `use`, in the middle of a run: en-US (what a run begins with, as on CI) for Maestro flows, since with ja-JP
    # Gboard turns typed handles into kana; for Japanese screenshots sign in, then `locale ja-JP`: the app keeps its
    # session. Outside of `use` it stays until the next one.
    hold locale "${2:?ja-JP|en-US}"
    speak "$2"
    echo "locale $2" ;;
  use)
    shift; asks_for "$@"; shift "$TAKEN"
    [ $# -gt 0 ] || { echo "usage: android.sh use [--language <tag>] [--metro <port>] <command…>" >&2; exit 2; }
    hold_any ready use "$@"
    if running; then watch_idle; answers; else boot "$AVD"; fi
    $NESTED || known_state "$LANGUAGE"
    clean_media
    prepare
    bring_metro
    run "$ACCOUNTS" "$@" ;;
  small|fold)
    avd=tokuly-$1; shift; asks_for "$@"; shift "$TAKEN"
    [ $# -gt 0 ] || { echo "usage: android.sh small|fold [--language <tag>] [--metro <port>] <command…>" >&2; exit 2; }
    # A virtual device runs once: its next user waits before taking an emulator's place.
    exec 7<>"$D/run/$avd.lock"
    flock -n 7 || { echo "$avd in use by another agent; waiting…" >&2; flock 7; }
    hold_any stopped "${avd#tokuly-}" "$@"
    was_running=false; running && was_running=true
    trap 'halt; if $was_running; then boot "$AVD"; fi; let_go' EXIT
    halt; boot "$avd"
    PREVIOUS= # of the emulator that made way: who used this phone last is not known
    known_state "$LANGUAGE"
    clean_media
    prepare
    bring_metro
    run "$ACCOUNTS" "$@" 7>&- ;;
  shot)
    file=${2:?file.png}
    # A bare name goes to the checkout's own folder, never where another agent has the same one.
    case "$file" in */*) ;; *) file=$("${SELF%/*}/scratch.sh")/$file ;; esac
    adb exec-out screencap -p >"$file"; echo "$file" ;;
  *) echo "usage: android.sh use|small|fold <command…> | status | start [<n>] | stop [<n>] | env | locale <tag> | shot <file>" >&2; exit 2 ;;
esac
