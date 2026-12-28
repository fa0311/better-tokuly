#!/usr/bin/env bash
# crates/unify still has the features the workspace's dependencies resolve to (backend/README.md):
# behind them, it keeps old versions in the lock file and every crate builds its own set again.
# Needs cargo; takes cargo-hakari as its project releases it, for x86-64 and ARM Linux and for a Mac.
set -euo pipefail
cd "$(dirname "$0")/../../backend/crates/unify"
version=0.9.39
case "$(uname -s) $(uname -m)" in
  "Linux x86_64") target=x86_64-unknown-linux-musl sha256=6437e3dede815ff68b7671c15ad65240a7c80118e5a6a07d68ff85d29e78d017 ;;
  "Linux aarch64") target=aarch64-unknown-linux-gnu sha256=c92f6c556e84f00da1ea0a26217eea5be3d701f1ee9d24a04066a46b65886fbc ;;
  Darwin*) target=universal-apple-darwin sha256=c1f84026b805cc7fb31c271e8b0720abadb8d9416d126c76d6fc50a2a147d7f9 ;;
  *) echo "no cargo-hakari release for $(uname -sm)" >&2; exit 1 ;;
esac
dir=$(mktemp -d)
trap 'rm -rf "$dir"' EXIT
archive="cargo-hakari-$version-$target.tar.gz"
curl -fsSL --retry 3 -o "$dir/$archive" "https://github.com/guppy-rs/guppy/releases/download/cargo-hakari-$version/$archive"
# A Mac's sha256sum has no --check --quiet, and an older one has only shasum.
got=$({ sha256sum "$dir/$archive" 2>/dev/null || shasum -a 256 "$dir/$archive"; } | cut -d ' ' -f 1)
[ "$got" = "$sha256" ] || { echo "$archive is not what was released: $got" >&2; exit 1; }
mkdir "$dir/hakari"
tar -xzf "$dir/$archive" -C "$dir/hakari"
PATH="$(dirname "$(find "$dir/hakari" -name cargo-hakari -type f)"):$PATH"
cargo hakari generate --diff || { echo "::error::run cargo hakari generate in backend/crates/unify"; exit 1; }
