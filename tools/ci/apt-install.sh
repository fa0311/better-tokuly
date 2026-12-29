#!/usr/bin/env bash
# Installs packages on a runner without letting a mirror that stalls eat the job:
#
#   tools/ci/apt-install.sh ffmpeg
#
# Everything that needs the network (the lists and the packages) gets 150 seconds, three times;
# usually it takes a few. What is already downloaded is kept for the next try. The installation
# itself is local and has no limit: stopped in the middle it would leave dpkg half done.
set -euo pipefail
[ $# -gt 0 ] || { echo "usage: apt-install.sh <package>…" >&2; exit 2; }
for attempt in 1 2 3; do
  # apt's own limit is for a connection that sends nothing; the outer one is for one that trickles.
  if sudo timeout --kill-after=10 150 bash -euc '
    apt() { apt-get -q -o Acquire::Retries=2 -o Acquire::http::Timeout=20 -o Acquire::https::Timeout=20 "$@"; }
    apt update
    apt install -y --no-install-recommends --download-only "$@"' apt "$@"; then
    sudo apt-get install -y -qq --no-install-recommends "$@"
    exit
  fi
  echo "::warning::downloading $*: attempt $attempt failed or stalled"
done
exit 1
