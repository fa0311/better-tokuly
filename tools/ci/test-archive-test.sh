#!/usr/bin/env bash
# `tools/ci/test-archive.sh run` starts every program of its group, or it fails. The programs
# here are small scripts in the place of test binaries.
#
#   tools/ci/test-archive-test.sh
set -euo pipefail
cd "$(dirname "$0")/../.."
work="$(mktemp -d)"
trap 'rm -rf "$work"' EXIT

# program <name> <what it does>
program() { printf '#!/bin/sh\n%s\n' "$2" >"$work/bin/$1-0"; chmod +x "$work/bin/$1-0"; }
# archive <name of a program>…: group 1 of a new archive, in this order
archive() {
  for name in "$@"; do printf '1\ttools/ci\t%s-0\n' "$name"; done >"$work/bin/groups"
  printf '2\ttools/ci\tof_another_group-0\n' >>"$work/bin/groups"
}
# expect <green | red> <what the output has> <case>
expect() {
  local got=green
  tar -C "$work/bin" -cf - . | zstd -q -f -o "$work/tests.tar.zst"
  tools/ci/test-archive.sh run "$work/tests.tar.zst" 1 >"$work/output" 2>&1 || got=red
  if [ "$got" != "$1" ] || ! grep -qF -- "$2" "$work/output"; then
    echo "test-archive-test: $3: $got, wanted $1 with \"$2\"" >&2
    cat "$work/output" >&2
    exit 1
  fi
  echo "ok: $3"
}

mkdir -p "$work/bin/programs"
: >"$work/bin/programs.list"
program passes 'echo "test result: ok. 1 passed"'
program reads_its_input 'cat >/dev/null; echo "test result: ok. 1 passed"'
program fails 'echo "test result: FAILED. 1 failed"; exit 101'
program says_nothing 'exit 0'
program leaves_a_process 'sleep 30 & echo "test result: ok. 1 passed"'

archive reads_its_input passes passes
expect green "3 of the 3 test binaries of group 1 ran, 0 failed" "a program that reads its input takes none of the list"

archive leaves_a_process passes
SECONDS=0
expect green "2 of the 2 test binaries of group 1 ran, 0 failed" "a process a test left behind"
[ "$SECONDS" -lt 20 ] || { echo "test-archive-test: the run waited for a process a test left behind" >&2; exit 1; }

archive fails passes
expect red "2 of the 2 test binaries of group 1 ran, 1 failed" "a failing program, and the ones after it run"

archive says_nothing passes
expect red "ended without a result" "a program that ends without a result"

# A last line without its end is one `read` gives up on.
printf '1\ttools/ci\tpasses-0\n1\ttools/ci\tpasses-0' >"$work/bin/groups"
expect red "group 1 lists 2 test binaries, 1 ran" "a program of the list that was not started"
