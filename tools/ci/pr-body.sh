#!/usr/bin/env bash
# Reads a pull request's description on stdin and names the sections of .github/pull_request_template.md
# that are missing or empty. A section is filled when text other than the template's comment stands
# under its heading. Exit 1 when one is not. Used by tools/agent/merge-pr.sh.
set -euo pipefail
body=$(sed 's/\r$//')
missing=()
while IFS= read -r heading; do
  filled=$(awk -v want="$heading" '
    /^## / { on = ($0 == want); next }
    on' <<<"$body" | sed -e ':a' -e 's/<!--[^>]*-->//g' -e '/<!--/{N;ba' -e '}' | tr -d '[:space:]')
  [ -n "$filled" ] || missing+=("$heading")
done <<'SECTIONS'
## What changed
## What you checked
## Libraries and standards looked at
## What this stops anyone from doing
## Rules kept
SECTIONS
[ "${#missing[@]}" -eq 0 ] && exit 0
printf 'the description leaves these sections of the template empty:\n'
printf '  %s\n' "${missing[@]}"
exit 1
