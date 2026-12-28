#!/usr/bin/env bash
# Fetches the clips and photographs the quality measurement encodes (sources.tsv: where each comes
# from, its licence, its SHA-256) into <dir>/clips and <dir>/photos. A clip is the named span of its
# source, kept almost lossless: that file is the "upload" the measurement encodes and compares with.
#
#   tools/media-quality/fetch.sh <dir>        FFMPEG=<path> for another ffmpeg
set -euo pipefail

here="$(cd "$(dirname "$0")" && pwd)"
. "$here/../lib/sha256.sh"
dir="${1:?usage: fetch.sh <directory outside the repository>}"
ffmpeg="${FFMPEG:-ffmpeg}"
mkdir -p "$dir/clips" "$dir/photos" "$dir/download"

grep -v '^#' "$here/sources.tsv" | while IFS=$'\t' read -r kind name start seconds sha256 url _; do
  case "$kind" in
    clip) out="$dir/clips/$name.mp4" ;;
    photo) out="$dir/photos/$name.jpg" ;;
    *) echo "sources.tsv: unknown kind '$kind'" >&2; exit 1 ;;
  esac
  [ -s "$out" ] && continue
  file="$dir/download/$name"
  echo "$name: $url"
  # Wikimedia answers 429 to downloads that follow each other at once.
  [ -z "${fetched:-}" ] || sleep 20
  fetched=1
  curl -fsSL --retry 5 --retry-delay 60 -A "media-quality-harness/1.0" -o "$file" "$url"
  verify_sha256 "$sha256" "$file"
  if [ "$kind" = photo ]; then
    mv "$file" "$out"
  else
    "$ffmpeg" -nostdin -v error -y -ss "$start" -t "$seconds" -i "$file" -map 0:v:0 -an \
      -c:v libx264 -preset fast -crf 8 -pix_fmt yuv420p "$out.part.mp4"
    mv "$out.part.mp4" "$out"
    rm "$file"
  fi
done
rmdir "$dir/download" 2>/dev/null || true
