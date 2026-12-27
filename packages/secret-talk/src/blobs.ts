/**
 * Files of secret talks in a browser, as `Blob`s: it holds their bytes outside the page's own memory,
 * on the disk when they are many, and drops them when nothing refers to them any more.
 */
import { sha256 } from "@noble/hashes/sha2.js";
import type { FileDesk } from "./files";

type Bytes = Uint8Array<ArrayBuffer>;

/** A `Blob` that is written like a file: each piece at its position, most of them behind the last. */
export class BlobWriter {
  private whole = new Blob();
  /** What came behind `whole`. */
  private pieces: Blob[] = [];
  private size = 0;

  write(data: Uint8Array, position = this.size): void {
    if (position === this.size) {
      this.pieces.push(new Blob([data as Bytes]));
      this.size += data.length;
      return;
    }
    const before = this.blob();
    const end = position + data.length;
    this.whole = new Blob([
      before.slice(0, position),
      new Uint8Array(Math.max(0, position - before.size)),
      data as Bytes,
      before.slice(end),
    ]);
    this.size = this.whole.size;
  }

  blob(): Blob {
    if (this.pieces.length) this.whole = new Blob([this.whole, ...this.pieces]);
    this.pieces = [];
    return this.whole;
  }
}

/** All of a stream as a `Blob`; a stream that fails leaves none. */
export async function blobOf(content: ReadableStream<Uint8Array>): Promise<Blob> {
  const writer = new BlobWriter();
  // Safari's streams cannot be iterated.
  const reader = content.getReader();
  for (let next = await reader.read(); !next.done; next = await reader.read())
    writer.write(next.value);
  return writer.blob();
}

export const blobDesk: FileDesk<Blob> = { store: blobOf, sha256: () => sha256.create() };
