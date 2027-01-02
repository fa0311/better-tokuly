import { Directory, File, Paths } from "expo-file-system";
import { wholeOf, writeWhole } from "./whole-file";

/**
 * The files of the home-screen widget (`#/features/widget`), in the app's own storage: what it shows
 * and the faces in it (`widget/`), and the pictures the library draws of it, one for each widget and
 * theme (`widget_images/`, `react-native-android-widget`). A disk that refuses reads as nothing kept.
 */
const folder = () => new Directory(Paths.document, "widget");
const faces = () => new Directory(folder(), "faces");
const shown = () => new File(folder(), "shown.json");
const drawn = () => new Directory(Paths.document, "widget_images");

/** Read at once: what is drawn is what is kept at that moment, never what was a moment ago. */
export function readWidget(): string | null {
  try {
    return wholeOf(shown())?.textSync() ?? null;
  } catch {
    return null;
  }
}

/** Keeps `text`, and of the faces those named in `held`. */
export function writeWidget(text: string, held: ReadonlySet<string>): void {
  try {
    const directory = faces();
    if (!directory.exists) directory.create({ idempotent: true, intermediates: true });
    writeWhole(shown(), text);
    for (const entry of directory.list())
      if (entry instanceof File && !held.has(entry.name)) entry.delete();
  } catch {
    // Not kept this time.
  }
}

/** The address of a kept face, or `null` when it is not here (yet). */
export function widgetFace(name: string): string | null {
  try {
    const file = new File(faces(), name);
    return file.exists ? file.uri : null;
  } catch {
    return null;
  }
}

/** Brings a face to the phone as `name`; answers whether it is here. `wanted` is asked again once it arrived. */
export async function fetchWidgetFace(
  url: string,
  name: string,
  wanted: () => boolean,
): Promise<boolean> {
  try {
    const file = new File(faces(), name);
    await File.downloadFileAsync(url, file, { idempotent: true });
    if (wanted()) return true;
    if (file.exists) file.delete();
  } catch {
    // The initial stays.
  }
  return false;
}

/** Removes all of it. */
export function removeWidget(): void {
  for (const directory of [folder(), drawn()]) {
    try {
      if (directory.exists) directory.delete();
    } catch {
      // The next start tries again (`keepOnly` of the feature's lifecycle).
    }
  }
}
