/**
 * Where this phone puts the files of secret talks while they are cleaned, encrypted, decrypted and
 * moved: on the disk, read and written a piece at a time. The app has as little as 192 MB of memory.
 */
import { NetworkError, TransferError } from "@tokuly/core/errors";
import { CustomSource, cleanMedia, type StreamTargetChunk } from "@tokuly/secret-talk/clean";
import type { ExternalPart } from "@tokuly/secret-talk/client";
import { type FileDesk, UnreadableFile } from "@tokuly/secret-talk/files";
import { File, FileMode } from "expo-file-system";
import { createHash } from "react-native-quick-crypto";
import { DiskFile } from "./disk-file";
import { place, remove } from "./shown-files";

/** Fills a new file of this phone's; when that fails, nothing of it stays. */
async function made(name: string, fill: (file: File) => Promise<unknown>): Promise<DiskFile> {
  const file = place(name);
  try {
    await fill(file);
    return new DiskFile(file.uri, true);
  } catch (error) {
    remove(file);
    throw error;
  }
}

async function writeAll(content: ReadableStream<Uint8Array>, file: File): Promise<void> {
  const reader = content.getReader();
  file.create();
  const handle = file.open(FileMode.WriteOnly);
  try {
    for (let next = await reader.read(); !next.done; next = await reader.read())
      if (next.value.length) await handle.writeBytes(next.value);
  } catch (error) {
    // A full disk: what is read from is let go of too.
    void reader.cancel(error).catch(() => {});
    throw error;
  } finally {
    handle.close();
  }
}

export const diskDesk: FileDesk<DiskFile> = {
  store: (content) => made("sealed", (file) => writeAll(content, file)),
  sha256: () => createHash("sha256"),
};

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
export const addressOf = async (content: ReadableStream<Uint8Array>, part: ExternalPart) =>
  (await made(nameOf(part), (file) => writeAll(content, file))).uri;

/** The encrypted bytes at an address of the object store. */
export async function download(url: string): Promise<DiskFile> {
  try {
    return await made("sealed", (file) => File.downloadFileAsync(url, file, { idempotent: true }));
  } catch (error) {
    // The library has no code for a refusal: both platforms put the status in its words.
    const status = Number(/status:? (\d{3})/.exec(String(error))?.[1]);
    if (status === 404) throw new UnreadableFile("gone");
    if (status) throw new TransferError(status);
    throw new NetworkError("download failed (network)", { cause: error });
  }
}

/** A video or a recording without what it says of its owner, copied from file to file. */
export async function cleanClip(
  uri: string,
  kind: "video" | "audio",
): Promise<{ content: DiskFile; contentType: string }> {
  const from = new File(uri);
  const input = from.open(FileMode.ReadOnly);
  /** A handle has one position, so what is asked for at the same time is read in turn. */
  let turn: Promise<unknown> = Promise.resolve();
  const read = (start: number, end: number): Promise<Uint8Array> => {
    const bytes = turn.then(() => {
      input.offset = start;
      return input.readBytes(end - start);
    });
    turn = bytes.catch(() => {});
    return bytes;
  };
  let contentType = "";
  try {
    const content = await made("clean", async (file) => {
      file.create();
      const output = file.open(FileMode.WriteOnly);
      const written = new WritableStream<StreamTargetChunk>({
        async write({ data, position }) {
          output.offset = position;
          await output.writeBytes(data);
        },
      });
      try {
        const source = new CustomSource({ getSize: () => from.size, read });
        contentType = await cleanMedia(source, written, kind);
      } finally {
        output.close();
      }
    });
    return { content, contentType };
  } finally {
    await turn;
    input.close();
  }
}
