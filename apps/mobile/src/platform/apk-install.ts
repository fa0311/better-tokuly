/**
 * Installing an update downloaded from GitHub's releases: Android only, and only the APK built
 * for GitHub (`src/features/app-update/self-update.ts`). Elsewhere (iOS, the test runner)
 * there is no installer: `apkInstaller` is `null` and the app offers the store or the release
 * page instead.
 */
export interface ApkInstaller {
  /** The package that installed the app (a store, the system's package installer), or `null`. */
  installer(): string | null;
  /** Whether the person allowed Tokuly to install apps. */
  canInstall(): boolean;
  /** Opens the system page where that is allowed. */
  openInstallSettings(): void;
  /** The SHA-256 of the file at `uri`, lower-case hex. */
  sha256(uri: string): Promise<string>;
  /** Whether the APK at `uri` is this app, signed by the key it was installed with. */
  sameSigner(uri: string): Promise<boolean>;
  /** Hands the APK at `uri` to the system installer. */
  install(uri: string): void;
}

export const apkInstaller: ApkInstaller | null = null;
