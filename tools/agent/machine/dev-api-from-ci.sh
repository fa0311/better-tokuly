#!/usr/bin/env bash
# The shared dev API from CI's build instead of a local one: compiling the API crate takes
# 13 GB and 14 minutes here and loses to the agents' builds for memory. The Backend image
# workflow (backend-image.yml) publishes ci-backend:sha-<commit> for main's backend changes;
# this takes the binary of the newest one that includes main's last backend change, through
# the Docker VM, and leaves it for pull-main.sh, which puts it in place (served.sh).
#   tools/agent/machine/dev-api-from-ci.sh
set -euo pipefail
here=$(dirname "$(readlink -f "$0")")
# shellcheck source=tools/agent/machine/machine.sh
. "$here/machine.sh"
# shellcheck source=tools/agent/machine/served.sh
. "$here/served.sh"
repo=$(git -C "$here" rev-parse --show-toplevel)
home=${TOKULY_DEV_HOME:-$HOME/tokuly-dev}
vm="$home/vm/ssh-vm.sh"
git -C "$repo" fetch -q origin
last=$(git -C "$repo" log -1 --format=%H origin/main -- backend proto ':!*.md')
owner=$(gh repo view --json owner --jq .owner.login)
name=$(gh repo view --json name --jq .name)
# The newest image that includes main's last backend change; while merges land faster than CI
# publishes, the newest image there is (a little behind beats hours behind).
sha="" newest=""
for tag in $(gh api "/users/$owner/packages/container/$name%2Fci-backend/versions?per_page=30" \
  --jq '.[].metadata.container.tags[] | select(startswith("sha-"))'); do
  candidate=${tag#sha-}
  git -C "$repo" merge-base --is-ancestor "$candidate" origin/main 2>/dev/null || continue
  [ -n "$newest" ] || newest=$candidate
  if git -C "$repo" merge-base --is-ancestor "$last" "$candidate" 2>/dev/null; then sha=$candidate; break; fi
done
if [ -z "$sha" ]; then
  [ -n "$newest" ] || { echo "no CI image of a main commit found" >&2; exit 1; }
  sha=$newest
  echo "note: no CI image includes ${last:0:8} yet; using ${sha:0:8}, $(git -C "$repo" rev-list --count "$sha..$last") commits behind" >&2
fi
# Its own name in the VM, which everyone uses.
file=tokuly-ci-$$
image="ghcr.io/$owner/$name/ci-backend:sha-$sha"
"$vm" "docker pull -q $image >/dev/null && c=\$(docker create $image) && docker cp \$c:/usr/local/bin/tokuly /tmp/$file; docker rm \$c >/dev/null"
mkdir -p "$home/target/main/debug" "$home/run"
scp -q -i "$home/vm/id_vm" -P "$(cat "$home/vm/ssh-port")" -o StrictHostKeyChecking=no -o UserKnownHostsFile=/dev/null \
  "dev@127.0.0.1:/tmp/$file" "$home/target/main/debug/tokuly.$file"
"$vm" "rm -f /tmp/$file"
chmod +x "$home/target/main/debug/tokuly.$file"
hand_over_api "$home/target/main/debug/tokuly.$file" "$sha" "$here/.."
api_says
