import { requireOptionalNativeModule } from "expo";
import type { ApkInstaller } from "./apk-install";

export type { ApkInstaller } from "./apk-install";

/** `modules/tokuly-apk-install`; `null` in a build without it (an older development client). */
export const apkInstaller: ApkInstaller | null =
  requireOptionalNativeModule<ApkInstaller>("TokulyApkInstall");
