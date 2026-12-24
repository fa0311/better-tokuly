import { Platform } from "react-native";
import type { PermissionState } from "./permissions";

/**
 * The phone's gallery (`expo-media-library`): the app only adds to it, and never reads it. The
 * library is loaded when it is first needed: an installed build from before it was added has no
 * such module, and says "unsupported" instead of failing to start.
 */
type Library = typeof import("expo-media-library");

let library: Promise<Library | null> | undefined;
function gallery(): Promise<Library | null> {
  library ??= import("expo-media-library").catch(() => null);
  return library;
}

/** From Android 11 on, an app may add to the gallery without asking. */
const FREE = Platform.OS === "android" && Number(Platform.Version) >= 30;

async function answered(
  ask: (library: Library) => Promise<{ granted: boolean; canAskAgain: boolean }>,
): Promise<PermissionState> {
  try {
    const module = await gallery();
    if (!module) return "unsupported";
    if (FREE) return "granted";
    const response = await ask(module);
    if (response.granted) return "granted";
    return response.canAskAgain ? "ask" : "denied";
  } catch {
    return "unsupported";
  }
}

/** Whether the app may add to the gallery, without prompting. */
export const galleryState = () => answered((module) => module.getPermissionsAsync(true));

/** The system's prompt, to add only (only `requestPermission` calls this). */
export const requestGallery = () => answered((module) => module.requestPermissionsAsync(true));

/** Puts a copy of a file of the app's into the gallery; the kind is told by its extension. */
export async function addToGallery(uri: string): Promise<void> {
  const module = await gallery();
  if (!module) throw new Error("no gallery in this build");
  await module.Asset.create(uri);
}
