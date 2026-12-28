# shellcheck shell=bash
# Sourced by the scripts that fetch something and check it. A Mac's `sha256sum` has no `--check --quiet`,
# and an older Mac has only `shasum`; what both print begins with the sum.

# The SHA-256 of a file, as lower-case hex.
sha256() { if command -v sha256sum >/dev/null; then sha256sum "$1"; else shasum -a 256 "$1"; fi | cut -d ' ' -f 1; }

# verify_sha256 <sum> <file>: fails, saying what it found, unless the file has that sum.
verify_sha256() {
  local got
  got=$(sha256 "$2") && [ "$got" = "$1" ] || { echo "$2 is not what was released: its SHA-256 is ${got:-unknown}" >&2; return 1; }
}
