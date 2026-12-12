import type { OfferedRelease } from "@tokuly/core/server";
import { Directory, File, Paths } from "expo-file-system";
import * as Network from "expo-network";
import { create } from "zustand";
import { apkInstaller } from "#/platform/apk-install";

/**
 * An app installed from GitHub's APK updates itself: the APK of the release on offer
 * (`releaseFor`) is downloaded in the app, its size and SHA-256 checked against what the server
 * says, its signer against this app's, and it is handed to the system installer. Only the APK
 * built for GitHub (`EXPO_PUBLIC_SELF_UPDATE=github`, `release.yml`) and only when no store
 * installed it: a store build never updates itself. docs/develop/mobile.md, "Updates".
 */

/** Installers that are stores: an app they installed is updated by them. */
const STORES = new Set([
  "com.android.vending",
  "com.amazon.venezia",
  "com.sec.android.app.samsungapps",
  "com.huawei.appmarket",
  "com.xiaomi.market",
  "com.xiaomi.mipicks",
  "com.heytap.market",
  "com.oppo.market",
  "com.vivo.appstore",
]);

/** Where an official APK is; anything else is never downloaded. */
const RELEASE_DOWNLOADS = "https://github.com/fa0311/better-tokuly/releases/download/";

/** Above this, a download on mobile data is asked first. */
const ASK_ON_CELLULAR_BYTES = 20 * 1024 * 1024;

/** Tries of one download before the person is asked to try again. */
const TRIES = 3;

const FOLDER = () => new Directory(Paths.cache, "updates");

export type UpdateStep =
  | { kind: "idle" }
  | { kind: "cellular"; size: number }
  | { kind: "downloading"; fraction: number | null }
  | { kind: "checking" }
  | { kind: "allow" }
  | { kind: "installing" }
  | { kind: "failed"; reason: "download" | "checksum" | "signer" };

interface SelfUpdateState {
  step: UpdateStep;
  /** The checked APK waiting for the person to allow installs, or handed to the installer. */
  pending: string | null;
}

export const useSelfUpdate = create<SelfUpdateState>(() => ({
  step: { kind: "idle" },
  pending: null,
}));

const set = (step: UpdateStep, pending: string | null = useSelfUpdate.getState().pending) =>
  useSelfUpdate.setState({ step, pending });

/** Whether this app updates itself from GitHub's releases. */
export function selfUpdates(): boolean {
  if (process.env.EXPO_PUBLIC_SELF_UPDATE !== "github" || !apkInstaller) return false;
  const installer = apkInstaller.installer();
  return installer === null || !STORES.has(installer);
}

/** The APK of `release`, only when it is an official one this app can download. */
export function apkOf(release: OfferedRelease | null): OfferedRelease["apk"] {
  const apk = release?.apk;
  if (!apk?.url.startsWith(RELEASE_DOWNLOADS)) return null;
  if (!/^[0-9a-f]{64}$/.test(apk.sha256) || !(apk.size > 0)) return null;
  return apk;
}

/** Deletes what an earlier update left: after an install, or a run that ended mid-way. */
export function sweepUpdates(): void {
  try {
    const folder = FOLDER();
    if (folder.exists) folder.delete();
  } catch {
    // Nothing to sweep, or the cache is being cleared by the system: the next start tries again.
  }
}

function forget(uri: string | null): void {
  if (!uri) return;
  try {
    const file = new File(uri);
    if (file.exists) file.delete();
  } catch {
    // Gone already.
  }
}

/**
 * Whether the file at `uri` is the APK the server described: its size first, then its SHA-256.
 * Nothing else is done with a file that is not.
 */
export async function matchesApk(
  uri: string,
  apk: { sha256: string; size: number },
): Promise<boolean> {
  if (!apkInstaller) return false;
  if (new File(uri).size !== apk.size) return false;
  return (await apkInstaller.sha256(uri)).toLowerCase() === apk.sha256.toLowerCase();
}

async function download(url: string, version: string): Promise<string | null> {
  const folder = FOLDER();
  folder.create({ idempotent: true, intermediates: true });
  const file = new File(folder, `tokuly-${version}.apk`);
  for (let attempt = 0; attempt < TRIES; attempt++) {
    forget(file.uri);
    const task = File.createDownloadTask(url, file, {
      onProgress: ({ bytesWritten, totalBytes }) =>
        set({ kind: "downloading", fraction: totalBytes > 0 ? bytesWritten / totalBytes : null }),
    });
    try {
      const done = await task.downloadAsync();
      if (done) return done.uri;
    } catch {
      // A dropped connection: tried again from the start, a little later.
      await new Promise((resolve) => setTimeout(resolve, 2_000 * (attempt + 1)));
    } finally {
      task.release();
    }
  }
  forget(file.uri);
  return null;
}

/** Installs the checked APK, or asks the person to allow installs from Tokuly first. */
export function installPending(): void {
  const { pending } = useSelfUpdate.getState();
  if (!pending || !apkInstaller) return;
  if (!apkInstaller.canInstall()) {
    set({ kind: "allow" }, pending);
    return;
  }
  set({ kind: "installing" }, pending);
  apkInstaller.install(pending);
}

/**
 * Downloads, checks and installs `release`. On mobile data a large file is asked first
 * (`cellularOk` once the person said yes). Each failure says why and deletes the file.
 */
export async function startUpdate(release: OfferedRelease, cellularOk = false): Promise<void> {
  const apk = apkOf(release);
  if (!apk || !apkInstaller) return;
  if (!cellularOk && apk.size > ASK_ON_CELLULAR_BYTES) {
    let network: Network.NetworkState | null = null;
    try {
      network = await Network.getNetworkStateAsync();
    } catch {
      // Unknown: downloaded as on Wi-Fi.
    }
    if (network?.type === Network.NetworkStateType.CELLULAR)
      return set({ kind: "cellular", size: apk.size }, null);
  }
  set({ kind: "downloading", fraction: 0 }, null);
  const uri = await download(apk.url, release.version);
  if (!uri) return set({ kind: "failed", reason: "download" }, null);
  set({ kind: "checking" }, null);
  try {
    if (!(await matchesApk(uri, apk))) {
      forget(uri);
      return set({ kind: "failed", reason: "checksum" }, null);
    }
    if (!(await apkInstaller.sameSigner(uri))) {
      forget(uri);
      return set({ kind: "failed", reason: "signer" }, null);
    }
  } catch {
    forget(uri);
    return set({ kind: "failed", reason: "checksum" }, null);
  }
  useSelfUpdate.setState({ pending: uri });
  installPending();
}

/**
 * The app came back to the front. Waiting for the permission: installs once it is given.
 * Handed to the installer and still here: the person cancelled it or it failed; the file goes
 * and the card offers the update again.
 */
export function backToFront(): void {
  const { step, pending } = useSelfUpdate.getState();
  if (step.kind === "allow" && apkInstaller?.canInstall()) {
    installPending();
    return;
  }
  if (step.kind === "installing") {
    forget(pending);
    set({ kind: "idle" }, null);
  }
}

/** Puts the flow back to its start (after "not now" on mobile data, or to try again). */
export function resetUpdate(): void {
  forget(useSelfUpdate.getState().pending);
  set({ kind: "idle" }, null);
}
