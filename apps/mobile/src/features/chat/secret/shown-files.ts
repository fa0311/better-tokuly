import { NetworkError, TransferError } from "@tokuly/core/errors";
import type { ExternalPart } from "@tokuly/secret-talk/client";
import { UnreadableFile } from "@tokuly/secret-talk/files";
import { randomUUID } from "expo-crypto";
import { Directory, File, Paths } from "expo-file-system";

/**
 * Files of secret talks on their way in and out of the encrypted store. A player, a picture and the
 * share sheet read files, so a file that is shown is decrypted into a folder of the app's cache for
 * as long as it is (`ShownFiles`), and what a run of the app that was ended left there goes when the
 * next one begins (`sweepShownFiles`). What is downloaded or uploaded is in a file, too, but encrypted.
 */
const FOLDER = new Directory(Paths.cache, "secret-files");

/** Each file has a folder of its own, named here while this run of the app has it. */
const live = new Set<string>();

function place(name: string): File {
  const id = randomUUID();
  live.add(id);
  const folder = new Directory(FOLDER, id);
  folder.create({ idempotent: true, intermediates: true });
  return new File(folder, name);
}

function remove(file: File): void {
  const folder = file.parentDirectory;
  live.delete(folder.name);
  if (folder.exists) folder.delete();
}

/** Throws away what an earlier run of the app left. */
export function sweepShownFiles(): void {
  if (!FOLDER.exists) return;
  for (const entry of FOLDER.list()) if (!live.has(entry.name)) entry.delete();
}

const EXTENSIONS: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/gif": "gif",
  "video/mp4": "mp4",
  "video/webm": "webm",
  "audio/mp4": "m4a",
  "audio/webm": "webm",
  "audio/ogg": "ogg",
  "audio/mpeg": "mp3",
};

/** A name the file systems of both platforms take; another app shows it when the file is handed over. */
function nameOf({ filename, contentType }: ExternalPart): string {
  const plain = filename.replace(/[\\/:*?"<>|\p{Cc}]/gu, "_").replace(/^\.+/, "");
  return plain.slice(-100) || `Tokuly.${EXTENSIONS[contentType] ?? "bin"}`;
}

/** Writes a decrypted file for the screens to read, until `releaseFile`. */
export async function addressOf(content: Uint8Array, part: ExternalPart): Promise<string> {
  const file = place(nameOf(part));
  try {
    await file.write(content);
  } catch (error) {
    remove(file);
    throw error;
  }
  return file.uri;
}

export function releaseFile(address: string): void {
  remove(new File(address));
}

/** The encrypted bytes at an address of the object store. */
export async function download(url: string): Promise<Uint8Array> {
  const file = place("sealed");
  try {
    await File.downloadFileAsync(url, file, { idempotent: true });
    return await file.bytes();
  } catch (error) {
    // The library has no code for a refusal: both platforms put the status in its words.
    const status = Number(/status:? (\d{3})/.exec(String(error))?.[1]);
    if (status === 404) throw new UnreadableFile("gone");
    if (status) throw new TransferError(status);
    throw new NetworkError("download failed (network)", { cause: error });
  } finally {
    remove(file);
  }
}

/** Hands encrypted bytes to `send` as a file, which is what uploads take. */
export async function asFile<T>(sealed: Uint8Array, send: (uri: string) => Promise<T>): Promise<T> {
  const file = place("sealed");
  try {
    await file.write(sealed);
    return await send(file.uri);
  } finally {
    remove(file);
  }
}
