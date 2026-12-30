#!/usr/bin/env bash
# The backend's test binaries, built once and run on several machines.
#
#   tools/ci/test-archive.sh pack <archive> <parts> <cargo test flags…>
#       builds the test binaries (`cargo test --no-run`), splits them into
#       <parts> groups that take about the same time (tools/ci/test-seconds.tsv;
#       a binary not listed there counts a tenth of a second per test) and
#       writes them, with the list, to <archive> (.tar.zst)
#   tools/ci/test-archive.sh run <archive> <part>
#       unpacks <archive> and runs the binaries of group <part> (1-based),
#       each from its crate's directory as `cargo test` would; runs them all,
#       prints how long each took (lines for tools/ci/test-seconds.tsv) and
#       fails at the end if any failed
#
# Why not cargo-nextest: it runs every test in a process of its own, and the
# testkit prepares a database (25 migrations, a ClickHouse schema) once per
# process. That is once per test binary under `cargo test`, and would be once
# per test, thousands of databases, under nextest.
#
# The checkout must be at the same path on every machine (it is on GitHub's
# runners): the tests find migrations and fixtures through paths compiled in.
set -euo pipefail
cd "$(dirname "$0")/../.."
root="$PWD"

pack() {
  local archive="$1" parts="$2"; shift 2
  # Next to the build, so that the binaries are linked into it rather than copied.
  local work; work="$(mktemp -d -p "$root/backend/target")"
  (cd backend && cargo test --no-run --message-format=json-render-diagnostics "$@") \
    | jq -r 'select(.reason == "compiler-artifact" and .executable != null)
             | "\(.profile.test)\t\(.manifest_path | sub("/Cargo.toml$"; ""))\t\(.executable)"' >"$work/artifacts"
  mkdir "$work/bin" "$work/bin/programs"
  # The crates' programs too, where they were built: integration tests run them
  # through the path cargo compiled in (CARGO_BIN_EXE_<name>).
  sed -n 's/^false\t[^\t]*\t//p' "$work/artifacts" | sort -u >"$work/bin/programs.list"
  while read -r exe; do ln -f "$exe" "$work/bin/programs/"; done <"$work/bin/programs.list"
  # Each test binary under a name of its own, with its crate's directory and the seconds it is
  # expected to take: as measured (test-seconds.tsv, by directory and target, the name without
  # its hash), or by its number of tests (listed in parallel).
  sed -n 's/^true\t//p' "$work/artifacts" | while IFS=$'\t' read -r dir exe; do
    ln -f "$exe" "$work/bin/"
    printf '%s\0%s\0' "$dir" "$exe"
  done | xargs -0 -n 2 -P "$(nproc)" sh -c '
    tests="$(cd "$1" && "$2" --list --format terse 2>/dev/null | grep -c ": test$" || true)"
    printf "%s\t%s\t%s\n" "$tests" "${1#"$0"/}" "$(basename "$2")"' "$root" >"$work/counted"
  awk -F'\t' 'NR == FNR { if ($0 !~ /^#/) seconds[$1 "\t" $2] = $3; next }
      { target = $3; sub(/-[0-9a-f]+$/, "", target)
        key = $2 "\t" target
        printf "%.1f\t%s\t%s\n", (key in seconds) ? seconds[key] : $1 / 10, $2, $3 }' \
    "$root/tools/ci/test-seconds.tsv" "$work/counted" | sort -rn >"$work/weighted"
  # Longest first, each to the group with the least to do so far.
  awk -F'\t' -v parts="$parts" '{
      best = 1; for (p = 2; p <= parts; p++) if (load[p] < load[best]) best = p
      load[best] += $1; print best "\t" $2 "\t" $3
    } END { for (p = 1; p <= parts; p++) printf "group %d: about %d s\n", p, load[p] > "/dev/stderr" }' \
    "$work/weighted" >"$work/bin/groups"
  tar -C "$work/bin" -cf - . | zstd -T0 -3 --long=30 -q -o "$archive"
  echo "$(wc -l <"$work/weighted") test binaries, $(du -h "$archive" | cut -f1) archived"
  rm -rf "$work"
}

run() {
  local archive="$1" part="$2"
  local bin; bin="$(mktemp -d)"
  zstd -dc --long=30 "$archive" | tar -C "$bin" -xf -
  while read -r exe; do
    mkdir -p "$(dirname "$exe")" && cp "$bin/programs/$(basename "$exe")" "$exe"
  done <"$bin/programs.list"
  local failed=() took=() started
  # Without the list as its input: a program a test starts (ffmpeg) reads what it is given, and
  # the test programs named there would be left out of a green run.
  while IFS=$'\t' read -r group dir name; do
    [ "$group" = "$part" ] || continue
    echo "::group::$dir $name"
    started=$SECONDS
    if (cd "$dir" && CARGO_MANIFEST_DIR="$root/$dir" "$bin/$name" </dev/null); then
      echo "::endgroup::"
    else
      echo "::endgroup::"
      echo "::error::$dir: $name failed"
      failed+=("$dir $name")
    fi
    took+=("$(printf '%s\t%s\t%s' "$dir" "${name%-*}" "$((SECONDS - started))")")
  done <"$bin/groups"
  rm -rf "$bin"
  echo "::group::seconds per binary"
  printf '%s\n' "${took[@]}" | sort
  echo "::endgroup::"
  if [ "${#failed[@]}" -gt 0 ]; then
    printf 'FAILED: %s\n' "${failed[@]}" >&2
    exit 1
  fi
}

case "${1:-}" in
  pack) shift; pack "$@" ;;
  run) shift; run "$@" ;;
  *) sed -n '2,13p' "$0" | sed 's/^# \{0,1\}//'; exit 1 ;;
esac
