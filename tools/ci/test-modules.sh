#!/usr/bin/env bash
# Every file of a crate's integration tests is a module of its test binary.
#
#   tools/ci/test-modules.sh
#
# The tests of a backend crate are one binary, `tests/<crate>/main.rs`, with a
# `mod <file>;` per file beside it. Rust says nothing about a file no `mod`
# names: its tests would quietly never run. This fails for each such file.
set -euo pipefail
cd "$(dirname "$0")/../.."

missing=0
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
      echo "$path: add \`mod $module;\` to $main, or its tests never run" >&2
      missing=1
    fi
  done
done
exit "$missing"
