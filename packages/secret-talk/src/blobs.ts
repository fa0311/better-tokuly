/**
 * Files of secret talks in a browser, as `Blob`s: it holds their bytes outside the page's own memory,
 * on the disk when they are many, and drops them when nothing refers to them any more.
 */
import { sha256 } from "@noble/hashes/sha2.js";
import { type FileDesk, watched } from "./files";

/**
 * All of a stream as a `Blob`; a stream that fails leaves none, and its error is thrown. A response
 * is how a browser is given a `Blob` piece by piece: one joined from a thousand small ones cannot be
 * read back in Chrome.
 */
export async function blobOf(content: ReadableStream<Uint8Array>): Promise<Blob> {
  let failed: { error: unknown } | undefined;
  const body = watched(content, {
    piece: () => {},
    error: (error) => {
      failed = { error };
      return error;
    },
  });
  try {
    return await new Response(body as ReadableStream<Uint8Array<ArrayBuffer>>).blob();
  } catch (error) {
    // Browsers have words of their own for a body that breaks off.
    throw failed ? failed.error : error;
  }
}

export const blobDesk: FileDesk<Blob> = { store: blobOf, sha256: () => sha256.create() };

/**
 * A `Blob` that is written like a file: each piece at its position. Nearly all of them follow the one
 * before; a few come last and say in the front what was not known there (`cleanMedia`).
 */
export function writeBlob(): {
  written: WritableStream<{ data: Uint8Array<ArrayBuffer>; position: number }>;
  /** What was written, once that is all of it. */
  blob(): Promise<Blob>;
} {
  const { readable, writable } = new TransformStream<Uint8Array, Uint8Array>();
  const whole = blobOf(readable);
  // Whoever writes hears of a failure first, and may never ask for the rest.
  whole.catch(() => {});
  const writer = writable.getWriter();
  const later: Array<{ data: Uint8Array<ArrayBuffer>; position: number }> = [];
  let size = 0;
  return {
    written: new WritableStream({
      async write({ data, position }) {
        if (position > size) throw new Error("a piece is missing");
        // What is written over is kept until the rest is there.
        const over = Math.min(data.length, size - position);
        if (over) later.push({ data: data.slice(0, over), position });
        size += data.length - over;
        if (over < data.length) await writer.write(data.slice(over));
      },
      close: () => writer.close(),
      abort: (reason) => writer.abort(reason),
    }),
    async blob() {
      let blob = await whole;
      for (const { data, position } of later)
        blob = new Blob([blob.slice(0, position), data, blob.slice(position + data.length)]);
      return blob;
    },
  };
}
