# shellcheck shell=bash
# The machine's Android emulators, for the scripts that source this (android.sh, pull-main.sh, dev.sh,
# setup-android.sh, env-check.sh). How many it runs at most is the number in $TOKULY_DEV_HOME/emulators
# (setup-android.sh writes it; 1 without the file, TOKULY_EMULATORS for one command). Emulator <n> has
#   the serial emulator-<5552 + 2n>, the virtual device tokuly-<n>, run/emulator-<n>.lock and .pid,
#   logs/emulator-<n>.log;
# the first one goes without the number (tokuly, emulator.lock, …). Whoever changes something on an
# emulator holds its lock; machine/emulator-lock, a copy next to adb and maestro, knows the same names.
# Fits bash 3.2 (macOS).
#
# Why this pool is our own and not Simlock (github.com/callstackincubator/simlock, MIT; looked at: 0.12.0, December 2026,
# in the issue #2518). It leases emulators to agents, queues them, ends a lease with its process and runs without
# systemd. But every lease is a new copy of a device, deleted at its end, where `android.sh use` gives a running one
# with the app in it for a minute or two; copies can crash or restart just after the lease (its issues 2687, 2781);
# and it has no command that holds a lease around another one (2475). Look again when those three are closed.
EMULATORS_HOME=${TOKULY_DEV_HOME:-$HOME/tokuly-dev}

emulator_count() {
  local n=${TOKULY_EMULATORS:-}
  [ -n "$n" ] || n=$(cat "$EMULATORS_HOME/emulators" 2>/dev/null) || n=1
  case "$n" in '' | *[!0-9]* | 0*) n=1 ;; esac
  # adb looks for emulators on sixteen ports.
  [ "$n" -le 16 ] || n=16
  echo "$n"
}
emulator_name() { if [ "$1" = 1 ]; then echo emulator; else echo "emulator-$1"; fi; }
emulator_avd() { if [ "$1" = 1 ]; then echo tokuly; else echo "tokuly-$1"; fi; }
emulator_port() { echo $((5552 + 2 * $1)); }
emulator_lock() { echo "$EMULATORS_HOME/run/$(emulator_name "$1").lock"; }
emulator_pid() { echo "$EMULATORS_HOME/run/$(emulator_name "$1").pid"; }
# Whether emulator <n> runs: the PID in the file is still an emulator on its port.
emulator_running() {
  local pid
  pid=$(cat "$(emulator_pid "$1")" 2>/dev/null) && [ -n "$pid" ] || return 1
  case "$(ps -ww -o args= -p "$pid" 2>/dev/null) " in *" -port $(emulator_port "$1") "*) ;; *) return 1 ;; esac
}
# A checkout's own Metro has its place with an emulator: `dev.sh metro-here` runs inside `android.sh use`, and writes down
# whose hold it serves, as the emulator's number and what the lock says of the holder.
metro_hold() { echo "$EMULATORS_HOME/run/metro-$1.hold"; }
my_hold() { echo "${TOKULY_EMULATOR:-1} $(cat "$(emulator_lock "${TOKULY_EMULATOR:-1}")")"; }
metro_serves_me() { my_hold >"$(metro_hold "$1")"; }
# Whether the hold Metro <name> serves is still on. One without that line is of a dev.sh from before: it goes by its
# connections.
metro_needed() { # <name> <port>
  local n said lock
  read -r n said 2>/dev/null <"$(metro_hold "$1")" || { [ "$(connections_to "$2")" -gt 0 ]; return; }
  lock=$(emulator_lock "$n")
  [ "$(cat "$lock" 2>/dev/null)" = "$said" ] && ! (exec 7<"$lock"; flock -s -n 7)
}
metro_port() { sed -n 's/.*expo start .*--port \([0-9]*\).*/\1/p' <<<"$(ps -ww -o args= -p "$1" 2>/dev/null)"; } # <pid>
# Puts machine/emulator-lock of this checkout in the place of adb and maestro (the real programs stay next to
# it as `<name>.real`), and says so where it was another one: setup-android.sh, and every pull of main.
wrap_emulator_programs() { # <the checkout's tools/agent/machine>
  local program maestro=$EMULATORS_HOME/maestro/bin/maestro
  [ -e "$maestro" ] || maestro=$HOME/.maestro/bin/maestro
  for program in "$EMULATORS_HOME/android/platform-tools/adb" "$maestro"; do
    [ -e "$program" ] || continue
    # A real program there (a first run, or an update put a new one in place) becomes `.real`;
    # a wrapper (of this version or an older one) never does. Then the current wrapper goes in.
    grep -q TOKULY_EMULATOR_LOCK "$program" || mv -f "$program" "$program.real"
    cmp -s "$program" "$1/emulator-lock" && continue
    # Renamed into place: a wrapper that waits for the lock still reads the old file.
    install -m 755 "$1/emulator-lock" "$program.new" && mv -f "$program.new" "$program"
    echo "${program##*/} takes the emulators' locks by $1/emulator-lock"
  done
}
# How many a machine with <cores> and <memory in GB> on <Linux|Darwin> runs. One takes 5 GB, and with
# the Maestro run and the Metro of whoever uses it 6 GB and two cores (measured: docs/agents/environments/mac.md).
# What the machine needs for everything else comes first: on a Mac 16 GB, on a Linux box, where the shared
# servers, the browsers, the models and the big Rust builds run, 60 GB (linux.md's memory budget).
emulators_that_fit() { # cores GB system
  local keep=60 n by_cores=$(($1 / 4))
  [ "$3" = Darwin ] && keep=16
  n=1; [ "$2" -gt "$keep" ] && n=$((1 + ($2 - keep) / 6))
  [ "$n" -le "$by_cores" ] || n=$by_cores
  [ "$n" -le 3 ] || n=3
  [ "$n" -ge 1 ] || n=1
  echo "$n"
}
