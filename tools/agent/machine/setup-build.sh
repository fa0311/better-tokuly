#!/usr/bin/env bash
# Shared Rust build set-up for many agents on one machine (Linux or macOS): sccache (30 GiB cache, or
# what TOKULY_SCCACHE_GB says once) behind rustc-gate, which limits concurrent compilations machine-wide, wired into every cargo build via
# ~/.cargo/config.toml, and tsc-gate, the same for type checks. How many of each at once: machine.sh.
: "${TOKULY_DEV_HOME:=$HOME/tokuly-dev}"
set -euo pipefail
D=$TOKULY_DEV_HOME
HERE=$(cd "$(dirname "$0")" && pwd)
# shellcheck source=tools/agent/machine/machine.sh
. "$HERE/machine.sh"
mkdir -p "$D/libexec" "$D/libexec-build" "$D/run/rustc-slots/heavy" "$D/run/rustc-slots/normal" "$HOME/.cargo/bin"

# The real binary: sccache with sccache-rust-basedirs.patch, which lets the gate leave each
# agent's worktree and target directory out of the cache key. It must keep the name `sccache`
# (see rustc-gate). Built without the gate, which needs this binary to run; the patch it was
# built with is recorded next to it.
patch_sum=$(sha256sum < "$HERE/sccache-rust-basedirs.patch")
if [ "$(cat "$D/libexec/sccache.patch" 2>/dev/null)" != "$patch_sum" ]; then
  src="$D/libexec-build/sccache-0.19.0"
  rm -rf "$src"
  curl -sSfL https://static.crates.io/crates/sccache/sccache-0.19.0.crate | tar -xz -C "$D/libexec-build"
  patch -d "$src" -p1 < "$HERE/sccache-rust-basedirs.patch"
  RUSTC_WRAPPER= CARGO_TARGET_DIR="$src/target" cargo build --release --locked --manifest-path "$src/Cargo.toml"
  install -m 755 "$src/target/release/sccache" "$D/libexec/sccache.new"
  mv "$D/libexec/sccache.new" "$D/libexec/sccache"
  echo "$patch_sum" > "$D/libexec/sccache.patch"
  rm -rf "$src"
  echo "sccache rebuilt: give it the next SCCACHE_SERVER_PORT in rustc-gate; stop the old server once idle"
fi

# The gate points sccache at this file (sccache looks for its own in another place on each system). A
# cache that is there already stays where it is.
cache="$D/sccache"; [ -d "$HOME/.cache/sccache" ] && cache="$HOME/.cache/sccache"
size=$(sed -n 's/^size = //p' "$D/libexec/sccache.toml" 2>/dev/null || true) # as set before
[ -n "${TOKULY_SCCACHE_GB:-}" ] && size=$((TOKULY_SCCACHE_GB * 1073741824))
printf '[cache.disk]\ndir = "%s"\nsize = %d\n' "$cache" "${size:-32212254720}" > "$D/libexec/sccache.toml.new"
mv "$D/libexec/sccache.toml.new" "$D/libexec/sccache.toml"
# What both gates read of the machine, before them: they do not run without it.
install -m 644 "$HERE/machine.sh" "$D/libexec/machine.sh.new"
mv "$D/libexec/machine.sh.new" "$D/libexec/machine.sh"
# Renamed into place: bash reads a running script as it goes, and running gates keep the old file.
install -m 755 "$HERE/rustc-gate" "$HOME/.cargo/bin/sccache.new"
mv "$HOME/.cargo/bin/sccache.new" "$HOME/.cargo/bin/sccache"
# A wrapper set before (plain sccache) gives way to the gate; the file's other settings stay.
if grep -q '^rustc-wrapper' "$HOME/.cargo/config.toml" 2>/dev/null; then
  sed -e "s|^rustc-wrapper.*|rustc-wrapper = \"$HOME/.cargo/bin/sccache\"|" -e "s|^jobs = .*|jobs = $(gate_number jobs)|" "$HOME/.cargo/config.toml" > "$HOME/.cargo/config.toml.new"
  mv "$HOME/.cargo/config.toml.new" "$HOME/.cargo/config.toml"
else
  cat >> "$HOME/.cargo/config.toml" <<CFG

[build]
# A share per build; the machine-wide limit is the gate.
jobs = $(gate_number jobs)
rustc-wrapper = "$HOME/.cargo/bin/sccache"
CFG
fi
echo "done: builds need CARGO_INCREMENTAL=0 for the cache to work"

# Type checks: pnpm runs every package script through tsc-gate (its `scriptShell`), which lets a few
# `tsc` run at once and waits for memory before one starts. Renamed into place like rustc-gate.
pnpm_config=$(pnpm_config)
mkdir -p "$D/run/tsc-slots" "$(dirname "$pnpm_config")"
install -m 755 "$HERE/tsc-gate" "$D/libexec/tsc-gate.new"
mv "$D/libexec/tsc-gate.new" "$D/libexec/tsc-gate"
touch "$pnpm_config"
{ sed '/^scriptShell:/d' "$pnpm_config"; echo "scriptShell: $D/libexec/tsc-gate"; } > "$pnpm_config.new"
mv "$pnpm_config.new" "$pnpm_config"

# Browser tests: the workers of a run, where they are not the 3 apps/web/e2e/machine-gate.ts takes by itself.
if [ ! -e "$D/e2e-gate.json" ] && [ "$(gate_number e2e-workers)" != 3 ]; then
  printf '{ "workers": %d }\n' "$(gate_number e2e-workers)" > "$D/e2e-gate.json"
fi
