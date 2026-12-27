import type { StoredBytes } from "@tokuly/secret-talk/files";
import { File, FileMode } from "expo-file-system";
import type { UploadState } from "#/features/media/upload";
import { remove } from "./shown-files";

/** Read at once: a crossing from the disk to JavaScript takes about as long for a byte. */
const PIECE_BYTES = 1024 * 1024;

/** A file on the disk. One in `place` is this phone's for a while, until `discard`. */
export class DiskFile implements StoredBytes {
  readonly size: number;
  /** How far its upload came: a retry goes on from there. */
  upload?: UploadState;

  constructor(
    readonly uri: string,
    private readonly ours = false,
  ) {
    this.size = new File(uri).size;
  }

  stream(): ReadableStream<Uint8Array> {
    // The library's own stream reads a kilobyte at a time.
    const handle = new File(this.uri).open(FileMode.ReadOnly);
    return new ReadableStream<Uint8Array>(
      {
        async pull(controller) {
          try {
            const piece = await handle.readBytes(PIECE_BYTES);
            if (piece.length) return controller.enqueue(piece);
          } catch (error) {
            handle.close();
            throw error;
          }
          handle.close();
          controller.close();
        },
        cancel: () => handle.close(),
      },
      { highWaterMark: 0 },
    );
  }

  discard(): void {
    if (this.ours) remove(new File(this.uri));
  }
}
