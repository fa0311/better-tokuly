---
name: tokuly-ops
description: Day-to-day operations for agents working on Tokuly — checking the state of the repo, merging PRs safely, the Android emulator, images in a PR. Use instead of hand-writing long gh/git/adb command chains.
---

# Tokuly operations

The scripts are in `tools/agent/`; each has its usage in its header. They keep their state under
`$TOKULY_DEV_HOME` (default `~/tokuly-dev`): worktrees, logs, the Android SDK, secrets. Labels, Draft PRs and
who merges: `docs/agents/collaboration.md`; the machine's rules: `docs/agents/environments/linux.md` or `mac.md`.

| Task | Command |
|---|---|
| What needs attention: open PRs, new issues and comments with their authors, CI on main, services, the machine | `tools/agent/watchdog.sh` |
| Unread discussion notifications of this repository only | `tools/agent/github-inbox.sh` |
| The checkout's own places: build directory, folder for temporary files, services' addresses; its name for `dev.sh …-here` | `eval "$(tools/agent/scratch.sh env)"`, `tools/agent/scratch.sh`, `scratch.sh name`, `scratch.sh drop` |
| Merge a PR: ready, mergeable, squash at the reviewed head, then delete the branch | `tools/agent/merge-pr.sh <pr> --sha <reviewed head>` (`--merge` for a fix PR into a feature branch). One that touches `backend/` or `proto/` is compiled first, tests included, as merged into main: some minutes, on a machine with Rust |
| Android emulators | installs and Maestro runs only through `tools/agent/android.sh use <command…>`, which gives the command a free emulator of the machine's (`ANDROID_SERIAL`), or `small`/`fold <command…>` on other screens; one `use` for everything that belongs together. `android.sh status` lists them and who holds which; `start\|stop [<n>]`, `env`, `locale <ja-JP\|en-US>`, `shot <png>` |
| The whole web suite in one engine, in CI's parts; goes on where it was stopped | `TOKULY_WEB_URL=<a production build> tools/agent/browser-run.sh <chromium\|firefox\|webkit>` (docs/develop/testing.md#web) |
| Every screen of the web photographed in a seeded world, as one gallery to review (`$TOKULY_DEV_HOME/screens/<checkout>/<run>/index.html`) | `TOKULY_WEB_URL=<a production build> pnpm --filter @tokuly/web screens [--only <areas>] [--run <name>]` (docs/develop/testing.md#screenshot-gallery) |
| The app's screens on an emulator, into the same gallery beside the web's | `tools/agent/android.sh use pnpm --filter @tokuly/mobile screens --run <name> [--only <areas>]` (the environment it needs: docs/agents/environments/linux.md#emulator-vm-gpu) |
| Images in a PR (optional, test data only) | `gh pr create --attach <png>` when opening; later `tools/agent/pr-images.sh <pr> <png>...`; both need gh 2.99.0 |

Rules for every agent (authors of issues, the public repository): `docs/agents/rules.md`. Never edit a script while a run executes it (bash reads scripts as it goes): write a
new file and `mv` it into place.
