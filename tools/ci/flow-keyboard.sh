#!/usr/bin/env bash
# No phone flow puts the keyboard away with a bare `hideKeyboard`: on Android that is a press of Back, which leaves the
# page when the keyboard is down already (it goes by itself more often than a flow knows).
#
#   tools/ci/flow-keyboard.sh
#
# apps/mobile/maestro/subflows/keyboard-away.yaml presses it only while the keyboard is up.
set -euo pipefail
cd "$(dirname "$0")/../.."

found=$(git grep -nE '^[^#]*hideKeyboard' -- apps/mobile/maestro ':!apps/mobile/maestro/subflows/keyboard-away.yaml' || true)
[ -z "$found" ] || { printf '%s\n' "$found" >&2; echo "flow-keyboard: run subflows/keyboard-away.yaml, done-typing.yaml or done-writing.yaml instead" >&2; exit 1; }
