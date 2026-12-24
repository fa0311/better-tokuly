#!/usr/bin/env bash
# Packs the source map of the Android release build made in apps/mobile/android, for an error
# tracker (tools/upload-source-maps.sh): with it the frames of an error report name Tokuly's source.
#
#   apps/mobile/scripts/source-maps.sh <version> <archive.tar.gz>
#
# In the archive: the map React Native's build composed (from Hermes' bytecode back to the source),
# the bundle under the name the frames give it, and `release`, the build as its reports name it.
set -euo pipefail
version=${1:?version}; archive=${2:?archive}
build="$(cd "$(dirname "$0")/.." && pwd)/android/app/build/generated"
map="$build/sourcemaps/react/release/index.android.bundle.map"
[ -f "$map" ] || { echo "no source map of a release build: $map" >&2; exit 1; }
work="$(mktemp -d)"
trap 'rm -rf "$work"' EXIT
cp "$map" "$work/"
cp "$build/assets/react/release/index.android.bundle" "$work/"
echo "tokuly-android@$version" > "$work/release"
tar -C "$work" -czf "$archive" index.android.bundle index.android.bundle.map release
