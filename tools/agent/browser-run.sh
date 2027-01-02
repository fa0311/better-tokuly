#!/usr/bin/env bash
# The whole web suite in one engine, in CI's parts (`PLAYWRIGHT_SHARDS` of e2e.yml), one after the other:
#
#   TOKULY_WEB_URL=<a production build> tools/agent/browser-run.sh <chromium|firefox|webkit> [<first part>]
#
# Needs what the suite needs (docs/develop/testing.md#web): `eval "$(tools/agent/scratch.sh env)"` first. Each part
# has at most two workers, one where the machine's load is over 24 as it begins. What a part says is in
# `$TOKULY_DEV_HOME/logs/e2e-<engine>-<commit>/<part>.log`, and the traces of what failed stay under
# `apps/web/test-results/<engine>-<commit>-<part>`: clear them away once every failure has been looked into. A part
# that ended is not run again: with the first part left out, a run that was stopped goes on where it was. The last
# lines are the sums and every test that failed.
set -euo pipefail
engine=${1:?usage: browser-run.sh <chromium|firefox|webkit> [<first part>]}
: "${TOKULY_WEB_URL:?the address of a production build}"
repo=$(git -C "$(dirname "$(readlink -f "$0")")" rev-parse --show-toplevel)
commit=$(git -C "$repo" rev-parse --short=9 HEAD)
parts=$(sed -n 's/^  PLAYWRIGHT_SHARDS: \([0-9]*\)$/\1/p' "$repo/.github/workflows/e2e.yml")
logs=${TOKULY_DEV_HOME:-$HOME/tokuly-dev}/logs/e2e-$engine-$commit
mkdir -p "$logs"
echo "$engine on $commit, $parts parts, into $logs"

for ((part = ${2:-1}; part <= parts; part++)); do
  [ ! -e "$logs/$part.log" ] || continue
  load=$(uptime | sed 's/.*averages*: *//; s/[., ].*//')
  workers=2
  [ "$load" -lt 24 ] || workers=1
  echo "$(date +%H:%M) part $part of $parts, $workers workers"
  # Red tests end a part, not the run.
  TOKULY_E2E_BROWSER=$engine TOKULY_E2E_RUN=$engine-$commit-$part pnpm --dir "$repo" --filter @tokuly/web e2e \
    --shard="$part/$parts" --workers="$workers" >"$logs/$part.part" 2>&1 || true
  # The sums are there only when it came to its end: one that broke off is run again.
  grep -qE '^ +[0-9]+ (passed|failed|skipped)' "$logs/$part.part" || {
    echo "part $part broke off: $logs/$part.part" >&2
    exit 1
  }
  mv "$logs/$part.part" "$logs/$part.log"
  grep -E '^ +[0-9]+ (passed|failed|flaky|skipped|interrupted|did not run)' "$logs/$part.log"
done

echo "$engine on $commit, of $(find "$logs" -name '*.log' | wc -l) parts:"
cat "$logs"/*.log | awk '/^ +[0-9]+ (passed|failed|flaky|skipped|interrupted|did not run)/ { n = $1; $1 = ""; sub(/ \(.*/, ""); sum[$0] += n } END { for (what in sum) print " " what ": " sum[what] }'
grep -hE '^ +[0-9]+\) \[' "$logs"/*.log | sed -E 's/^ +[0-9]+\) //; s/ ─+$//' | sort -u || true
