#!/usr/bin/env bash
# Prints the tag (`sha-<12 hex>`) under which the images of this checkout's commit are already
# in the registry, published after every check passed on main (.github/workflows/images.yml);
# exits 1, saying why, when there are none.
#
# A commit that changes nothing an image is made of has the same images as the last commit
# that did. What an image is made of is everything in the repository but the paths listed
# below, which no Dockerfile reads and no check of the stack uses: a path missing from the list
# only costs a build, a path wrongly in it would release images that were never checked.
#
#   tools/ci/image-source.sh <registry>     e.g. ghcr.io/owner/repository
#
# Needs the full history (`fetch-depth: 0`) and a login that may read the registry.
set -euo pipefail
cd "$(dirname "$0")/../.."
registry="${1:?usage: image-source.sh <registry>}"

not_in_an_image=(
  ':(exclude)docs' ':(exclude)*.md' ':(exclude).github' ':(exclude).claude'
  ':(exclude)sdk' ':(exclude)apps/mobile' ':(exclude)apps/studio'
  ':(exclude)tools/agent' ':(exclude)tools/ci'
)
# The last commit that changed something an image is made of, and every commit since.
changed="$(git log -1 --format=%H -- . "${not_in_an_image[@]}")"
[ -n "$changed" ] || { echo "image-source: no commit found (is the history shallow?)" >&2; exit 1; }
for commit in $(git rev-list --first-parent "$changed^..HEAD"); do
  tag="sha-${commit::12}"
  complete=true
  for image in backend web tiles postgres; do
    # The tag without an architecture is made last, once both architectures passed.
    docker buildx imagetools inspect "$registry/$image:$tag" >/dev/null 2>&1 || { complete=false; break; }
  done
  if [ "$complete" = true ]; then echo "$tag"; exit 0; fi
done
echo "image-source: no published images for $(git rev-parse --short=12 "$changed")..$(git rev-parse --short=12 HEAD)" >&2
exit 1
