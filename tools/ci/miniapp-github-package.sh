#!/usr/bin/env bash
# Publishes the packed mini app SDK to GitHub Packages (npm.pkg.github.com), beside the copy the Release
# carries. GitHub only takes a package under its owner's name, so `@tokuly/miniapp` goes there as
# `@<owner>/tokuly-miniapp`; nothing else in the package changes, and people install it under its own name
# (docs/develop/miniapps.md). A version that is already there is left alone: a release whose SDK did not
# change publishes nothing.
#   NODE_AUTH_TOKEN=<token with write:packages> tools/ci/miniapp-github-package.sh <tokuly-miniapp-x.y.z.tgz> <owner>
set -euo pipefail
tgz=$(readlink -f "$1")
owner=$(printf '%s' "$2" | tr '[:upper:]' '[:lower:]')
: "${NODE_AUTH_TOKEN:?a token that may write packages}"
registry=https://npm.pkg.github.com
work=$(mktemp -d)
trap 'rm -rf "$work"' EXIT
tar -xzf "$tgz" -C "$work"
cd "$work/package"
name="@$owner/tokuly-miniapp"
npm pkg set name="$name" publishConfig.registry="$registry"
version=$(npm pkg get version | tr -d '"')
# The token is read from the environment by name; it is in no file that outlives this run.
printf '%s\n' "@$owner:registry=$registry" "//npm.pkg.github.com/:_authToken=\${NODE_AUTH_TOKEN}" > .npmrc
if npm view "$name@$version" version >/dev/null 2>&1; then
  echo "$name@$version is already published; nothing to do"
  exit 0
fi
npm publish --ignore-scripts
echo "published $name@$version"
