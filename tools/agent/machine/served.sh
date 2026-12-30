# shellcheck shell=bash
# What the shared web and the shared Metro serve: work trees of their own at one commit of main, with the packages and
# the generated API of that commit: `wt/shared-web`, and two for Metro that take turns, `wt/shared-metro` and
# `wt/shared-metro-2`. For dev.sh, which starts them there, and pull-main.sh, which moves them on; both source machine.sh
# before it.
# Not the main checkout: a Metro without a watcher keeps a bundle it has made, but reads what it has not made yet from
# the files as they are then (an image, the first bundle after its start), so a pull under it gave it two versions in
# one app; and a web server whose packages are replaced under it has two Reacts, and every page is a 500. So the
# checkout moves with every merge, the web's tree when nobody uses it, and Metro's by turns (metro-door.mjs).
# pnpm clones or links the packages into a tree: one took 90 MB and 20 seconds on a Mac (APFS).
# Fits bash 3.2 (macOS).
#   run/<web|metro>.of   the commit the running server was started from (dev.sh, metro-door.mjs)
main_checkout() { git -C "$1" worktree list --porcelain | sed -n '1s/^worktree //p'; } # any work tree of it
served_tree() { # web | metro
  local tree=$MACHINE_HOME/wt/shared-$1
  if [ "$1" = metro ]; then cat "$MACHINE_HOME/run/metro.tree" 2>/dev/null || echo "$tree"; else echo "$tree"; fi
}
# The tree of Metro's that is not served, for the next turn.
spare_tree() { case "$(served_tree metro)" in *-2) echo "$MACHINE_HOME/wt/shared-metro" ;; *) echo "$MACHINE_HOME/wt/shared-metro-2" ;; esac; }
# Whether one of the trees is at another commit than the main checkout: whoever moved that (a `git pull` by hand, the
# pull-main.sh of a branch from before these trees) did not have them follow.
served_behind() { # <main checkout>
  local server at main; main=$(git -C "$1" rev-parse HEAD)
  for server in web metro; do
    at=$(git -C "$(served_tree "$server")" rev-parse HEAD 2>/dev/null) || continue
    [ "$at" = "$main" ] || return 0
  done
  return 1
}

# What is made from the files and not in them, and the note beside each result of what it was made from: packages, from
# pnpm-lock.yaml and every package.json; the API's client, from the proto and buf files (`clean` of buf.gen.yaml
# empties src/gen, note included, so that a generate which did not finish has none). A step that failed, was stopped or
# never ran is made up for at the next look.
install_from=(pnpm-lock.yaml ':(glob)**/package.json')
install_note=node_modules/.made-from
generate_from=(proto buf.yaml buf.lock packages/api/buf.gen.yaml packages/api/scripts)
generate_note=packages/api/src/gen/.made-from
# The paths as they are in the current directory's tree now, in one line.
fingerprint() { git ls-files -z -- "$@" | xargs -0 sha256sum | sha256sum | cut -d' ' -f1; }
# Whether the result with the note $1 is made from something else than the paths after it.
is_behind() { local note=$1; shift; [ "$(cat "$note" 2>/dev/null)" != "$(fingerprint "$@")" ]; }
made_ready() (cd "$1" && ! is_behind "$install_note" "${install_from[@]}" && ! is_behind "$generate_note" "${generate_from[@]}")
# Installs and generates in the tree $1 what is behind. 1 when a step failed, a tracked file changed by it, or the
# client is not of proto/VERSION, which every call of the app is then refused for.
make_ready() (
  cd "$1" || exit 1
  status=0 before=$(git status --porcelain --untracked-files=no)
  if is_behind "$install_note" "${install_from[@]}"; then
    echo "pull-main: $1: pnpm install --frozen-lockfile" >&2
    if pnpm install --frozen-lockfile >&2; then fingerprint "${install_from[@]}" >"$install_note"
    else echo "pull-main: FAIL pnpm install in $1; the next pull tries again" >&2; exit 1; fi
  fi
  if is_behind "$generate_note" "${generate_from[@]}"; then
    echo "pull-main: $1: pnpm --filter @tokuly/api run generate" >&2
    if pnpm --filter @tokuly/api run generate >&2; then fingerprint "${generate_from[@]}" >"$generate_note"
    else echo "pull-main: FAIL generate in $1; the next pull tries again" >&2; status=1; fi
  fi
  if [ "$before" != "$(git status --porcelain --untracked-files=no)" ]; then
    echo "pull-main: install or a generator changed tracked files of $1 (a generated file is not ignored?):" >&2
    git status --porcelain --untracked-files=no >&2
    status=1
  fi
  made=$(sed -n 's/^export const API_VERSION = "\(.*\)";$/\1/p' packages/api/src/gen/version.ts 2>/dev/null)
  [ "$made" = "$(cat proto/VERSION)" ] || {
    echo "pull-main: FAIL the generated API client of $1 is of version ${made:-none}, proto/VERSION is $(cat proto/VERSION): the server refuses what is served from there; see why its generate fails" >&2
    status=1
  }
  exit "$status"
)
# Puts the tree of the shared <web|metro>, or the one given, at a commit, made when it is not there, with what belongs
# to that commit.
serve_commit() { # <web|metro> <main checkout> <commit> [<tree>]
  local tree=${4:-}; [ -n "$tree" ] || tree=$(served_tree "$1")
  mkdir -p "${tree%/*}"
  # -f: Expo writes into the tracked tsconfig.json.
  if [ -e "$tree/.git" ]; then git -C "$tree" checkout -q --detach -f "$3"; else git -C "$2" worktree add -q -f --detach "$tree" "$3"; fi &&
    make_ready "$tree"
}
