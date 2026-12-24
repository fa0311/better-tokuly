#!/usr/bin/env bash
# crates/unify still has the features the workspace's dependencies resolve to (backend/README.md):
# behind them, it keeps old versions in the lock file and every crate builds its own set again.
# Needs cargo; takes cargo-hakari as its project releases it, for x86-64 Linux.
set -euo pipefail
cd "$(dirname "$0")/../../backend/crates/unify"
version=0.9.39
sha256=6437e3dede815ff68b7671c15ad65240a7c80118e5a6a07d68ff85d29e78d017
dir=$(mktemp -d)
trap 'rm -rf "$dir"' EXIT
archive="cargo-hakari-$version-x86_64-unknown-linux-musl.tar.gz"
curl -fsSL --retry 3 -o "$dir/$archive" "https://github.com/guppy-rs/guppy/releases/download/cargo-hakari-$version/$archive"
echo "$sha256  $dir/$archive" | sha256sum --check --quiet
mkdir "$dir/hakari"
tar -xzf "$dir/$archive" -C "$dir/hakari"
PATH="$(dirname "$(find "$dir/hakari" -name cargo-hakari -type f)"):$PATH"
cargo hakari generate --diff || { echo "::error::run cargo hakari generate in backend/crates/unify"; exit 1; }
