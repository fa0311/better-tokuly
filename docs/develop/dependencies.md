# Dependencies

[Dependabot](../../.github/dependabot.yml) proposes updates every week; reading and merging one is in
[`process.md`](../agents/process.md#reviewing-and-merging). What it leaves out is updated by hand, a security fix included (it opens no pull request for these; the alert is
on the repository's Security page):

- **Packages we patch** (`patchedDependencies` in [`pnpm-workspace.yaml`](../../pnpm-workspace.yaml), the patches
  in [`patches/`](../../patches)): together with their patch. Look first whether the new version has made the patch
  needless. If not, make it again with `pnpm patch <package>@<version>` and `pnpm patch-commit`, and check what the
  patch was for. A package patched for the first time is added to the ignored ones in `dependabot.yml`: its update
  would leave the patch without a package, which fails the whole run. An Expo module comes
  with its Android code already built, so a patch of its Kotlin does nothing until the module is named in
  `expo.autolinking.android.buildFromSource` of [`apps/mobile/package.json`](../../apps/mobile/package.json).
- **What an Expo SDK pins** (`expo`, `expo-*`, `react`, `react-native-*` and the rest listed there): together, with
  the SDK. `pnpm exec expo install --check` in `apps/mobile` names the versions.

Dependabot has no setting against going back a version: when `main` holds a release younger than the cooldown,
it can propose the one before it. Read the direction of every line of the diff.
