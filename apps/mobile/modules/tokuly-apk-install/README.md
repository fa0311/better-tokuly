# tokuly-apk-install

A local Expo module (autolinked from `apps/mobile/modules`, Android only) for an app installed
from GitHub's APK to update itself (`src/features/app-update/`, `docs/develop/mobile.md`,
"Updates"). The JS side is `src/platform/apk-install.android.ts`.

- `installer()`: who installed the app (`getInstallSourceInfo`), so a store install is never
  updated this way.
- `canInstall()` / `openInstallSettings()`: whether the person allowed "install unknown apps" for
  Tokuly, and the system page where it is allowed.
- `sha256(uri)`: the checksum of the downloaded APK, streamed in Kotlin (the file is hundreds of
  megabytes; JavaScript cannot hash it).
- `sameSigner(uri)`: whether the APK is this package signed by the key the app was installed
  with. Android refuses any other, so the app says so before handing it over.
- `install(uri)`: hands the APK to the system installer through its own `FileProvider`
  (`ApkFileProvider`, only the cache's `updates/` folder).

Looked at first: `expo-intent-launcher` (and the small installer packages on npm) can start the
installer, but none hashes a file, reads the install source or compares signatures, which this
needs anyway; the download itself is `expo-file-system`'s download task. The permission `REQUEST_INSTALL_PACKAGES` is not in this
module's manifest: `app.config.ts` adds it only to the GitHub build (`EXPO_PUBLIC_SELF_UPDATE`),
never to a store build.
