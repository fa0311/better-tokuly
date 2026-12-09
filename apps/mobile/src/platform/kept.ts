import { Directory, File, Paths } from "expo-file-system";

/**
 * What the app keeps on the device of the accounts signed in here, to show at a start before
 * the network answers (`#/features/session/kept`): small text files in the app's own storage,
 * which an uninstall deletes and no other app reads. Losing one costs a spinner, never data, so
 * nothing here throws: a disk that refuses reads as nothing kept and a write that fails is
 * dropped.
 */
const root = () => new Directory(Paths.document, "kept");

export async function readKept(name: string): Promise<string | null> {
  try {
    const file = new File(root(), name);
    return file.exists ? await file.text() : null;
  } catch {
    return null;
  }
}

export function writeKept(name: string, text: string): void {
  try {
    const directory = root();
    if (!directory.exists) directory.create({ idempotent: true, intermediates: true });
    new File(directory, name).writeSync(text);
  } catch {
    // Not kept this time.
  }
}

export function removeKept(name: string): void {
  try {
    const file = new File(root(), name);
    if (file.exists) file.delete();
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
      if (entry instanceof File && !keep(entry.name)) entry.delete();
  } catch {
    // The next start tries again.
  }
}
