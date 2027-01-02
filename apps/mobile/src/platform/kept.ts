import { Directory, File, Paths } from "expo-file-system";
import { deleteWhole, wholeName, wholeOf, writeWhole } from "./whole-file";

/**
 * What the app keeps on the device of the accounts signed in here, to show at a start before
 * the network answers (`#/features/session/kept`): small text files in the app's own storage,
 * which an uninstall deletes and no other app reads. Nothing here throws: a disk that refuses
 * reads as nothing kept, and a write that fails or is cut off leaves what was kept before
 * (`./whole-file`).
 */
const root = () => new Directory(Paths.document, "kept");

export async function readKept(name: string): Promise<string | null> {
  try {
    return (await wholeOf(new File(root(), name))?.text()) ?? null;
  } catch {
    return null;
  }
}

export function writeKept(name: string, text: string): void {
  try {
    const directory = root();
    if (!directory.exists) directory.create({ idempotent: true, intermediates: true });
    writeWhole(new File(directory, name), text);
  } catch {
    // Not kept this time.
  }
}

export function removeKept(name: string): void {
  try {
    deleteWhole(new File(root(), name));
  } catch {
    // Left behind: `keepOnly` sweeps it at the next start.
  }
}

/** Removes every kept file `keep` says no to (files of accounts that left this device). */
export function keepOnly(keep: (name: string) => boolean): void {
  try {
    const directory = root();
    if (!directory.exists) return;
    for (const entry of directory.list())
      if (entry instanceof File && !keep(wholeName(entry.name))) entry.delete();
  } catch {
    // The next start tries again.
  }
}
