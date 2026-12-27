import { randomUUID } from "expo-crypto";
import { Directory, File, Paths } from "expo-file-system";

/**
 * Files of secret talks on their way in and out of the encrypted store. A player, a picture and the
 * share sheet read files, so a file that is shown is decrypted into a folder of the app's cache for
 * as long as it is (`ShownFiles`), and what a run of the app that was ended left there goes when the
 * next one begins (`sweepShownFiles`). What is downloaded or uploaded is there too, but encrypted, and
 * so is a video between being cleaned and being encrypted (`./desk`), and a file on its way into a
 * report (`./evidence`).
 */
const FOLDER = new Directory(Paths.cache, "secret-files");

/** Each file has a folder of its own, named here while this run of the app has it. */
const live = new Set<string>();

export function place(name: string): File {
  const id = randomUUID();
  live.add(id);
  const folder = new Directory(FOLDER, id);
  folder.create({ idempotent: true, intermediates: true });
  return new File(folder, name);
}

export function remove(file: File): void {
  const folder = file.parentDirectory;
  live.delete(folder.name);
  if (folder.exists) folder.delete();
}

/** Throws away what an earlier run of the app left. */
export function sweepShownFiles(): void {
  if (!FOLDER.exists) return;
  for (const entry of FOLDER.list()) if (!live.has(entry.name)) entry.delete();
}

export function releaseFile(address: string): void {
  remove(new File(address));
}
