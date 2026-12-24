#!/usr/bin/env bash
# Every file of a crate's integration tests is a module of the crate's one test program.
#
#   tools/ci/test-modules.sh
#
# The tests of a backend crate are one program, `tests/<crate>/main.rs`, with a `mod <file>;` per file
# beside it (docs/develop/testing.md#backend). This fails for
#   - a file no `mod` names: Rust says nothing, and its tests would quietly never run;
#   - a file or a second main.rs next to that directory: cargo makes a program of its own of it, with
#     everything linked in once more (over 100 MB in every build directory).
set -euo pipefail
cd "$(dirname "$0")/../.."

wrong=0
complain() { echo "$1" >&2; wrong=1; }

for path in backend/crates/*/tests/*.rs backend/crates/*/tests/*/main.rs; do
  [ -e "$path" ] || continue
  crate="${path#backend/crates/}"; crate="${crate%%/*}"
  own="backend/crates/$crate/tests/$crate"
  [ "$path" = "$own/main.rs" ] && continue
  complain "$path is a test program of its own: move it to $own/ and add its \`mod\` line to $own/main.rs (helpers are \`crate::common\` there)"
done

for main in backend/crates/*/tests/*/main.rs; do
  dir="$(dirname "$main")"
  for path in "$dir"/*.rs "$dir"/*/mod.rs; do
    [ -e "$path" ] || continue
    case "$path" in
      "$main") continue ;;
      */mod.rs) module="$(basename "$(dirname "$path")")" ;;
      *) module="$(basename "$path" .rs)" ;;
    esac
    if ! grep -Eq "^(pub )?mod $module;" "$main"; then
      complain "$path: add \`mod $module;\` to $main, or its tests never run"
    fi
  done
done
exit "$wrong"
