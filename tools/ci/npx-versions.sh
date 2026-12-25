#!/usr/bin/env bash
# No script, workflow or document runs a tool through npx (or pnpm dlx) without saying its version.
#
#   tools/ci/npx-versions.sh
#
# What the workspace pins runs as `pnpm exec <tool>`: in a checkout without node_modules that fails, where
# npx takes whatever package has the tool's name from the registry (Biome is @biomejs/biome; `biome`
# is somebody else's). What the workspace does not pin says its version: `npx -y mapshaper@0.6.102`.
set -euo pipefail
cd "$(dirname "$0")/../.."

runner='(npx|pnpx|bunx|(pnpm|yarn) dlx)'
versioned="$runner( +-[-a-zA-Z]+)* +@?[a-zA-Z0-9._/-]+@[0-9]"
# Each call by itself, so that one with a version does not excuse another on its line.
found=$(git grep -nIoE "(^|[^a-zA-Z0-9_./-])$runner( +[-@a-zA-Z0-9._/]+)+" -- . ':!pnpm-lock.yaml' ':!tools/ci/npx-versions.sh' \
  | grep -vE "$versioned" || true)
[ -z "$found" ] || { printf '%s\n' "$found" >&2; echo "npx-versions: use \`pnpm exec <tool>\` for what the workspace pins, or name the version" >&2; exit 1; }
