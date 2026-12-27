import { NetworkError, TransferError } from "@tokuly/core/errors";
import { Directory, File, Paths } from "expo-file-system";

/**
 * A file of the server's brought to the phone for a moment, to be put in the gallery or handed to
 * another app. One at a time: the one before goes when the next is fetched, for an app it was
 * handed to may still be reading it after the share sheet closed.
 */
const FOLDER = new Directory(Paths.cache, "fetched");

/** The phone has no room for the file. */
export class NoSpaceError extends Error {
  constructor(options?: { cause?: unknown }) {
    super("no space left on the device", options);
    this.name = "NoSpaceError";
  }
}

/** Less free space than this is none: the system itself needs some. */
const SPARE_BYTES = 10_000_000;

/**
 * Whether a file of `bytes` has no room twice over (here, and as its copy in the gallery).
 * `bytes` is 0 where the server did not say.
 */
export const noRoomFor = (bytes: number) => Paths.availableDiskSpace < bytes * 2 + SPARE_BYTES;

/**
 * Downloads `url` (or copies a file of the app's) as `name` and answers the file's address on the phone. Rejects with a
 * `NoSpaceError`, a `TransferError` where the server refused (a file that is gone), and a
 * `NetworkError` otherwise.
 */
export async function fetchFile(url: string, name: string, bytes = 0): Promise<string> {
  forgetFetched();
  if (noRoomFor(bytes)) throw new NoSpaceError();
  FOLDER.create({ idempotent: true, intermediates: true });
  if (url.startsWith("file:")) {
    const copy = new File(FOLDER, name);
    await new File(url).copy(copy);
    return copy.uri;
  }
  try {
    return (await File.downloadFileAsync(url, new File(FOLDER, name), { idempotent: true })).uri;
  } catch (error) {
    // The library has no code for a refusal: both platforms put the status in its words.
    const status = /status:? (\d{3})/.exec(String(error))?.[1];
    if (status) throw new TransferError(Number(status));
    if (noRoomFor(0)) throw new NoSpaceError({ cause: error });
    throw new NetworkError("download failed (network)", { cause: error });
  }
}

export function forgetFetched(): void {
  if (FOLDER.exists) FOLDER.delete();
}
