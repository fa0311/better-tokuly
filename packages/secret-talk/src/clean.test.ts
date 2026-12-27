import { readFileSync } from "node:fs";
import {
  ALL_FORMATS,
  BufferSource,
  BufferTarget,
  Conversion,
  Input,
  Mp4OutputFormat,
  Output,
  type StreamTargetChunk,
} from "mediabunny";
import { describe, expect, it } from "vitest";
import { CannotClean, cleanImage, cleanMedia } from "./clean";

const file = (path: string) =>
  new Uint8Array(readFileSync(new URL(`../../../${path}`, import.meta.url)));
const photo = file("apps/web/e2e/fixtures/remote-photo.jpg");
const video = file("backend/crates/media/tests/fixtures/remote-av/tiny.mp4");
const PLACE = "35.0116N,135.7681E";
const has = (bytes: Uint8Array, text: string) => Buffer.from(bytes).includes(text);

/** An APP1 segment with an Exif block: turned a quarter (orientation 6), by a phone that says where it is. */
function exif(): Buffer {
  const text = Buffer.from(`${PLACE}\0`);
  const tiff = Buffer.alloc(8 + 2 + 2 * 12 + 4);
  tiff.write("II*\0", 0, "latin1");
  tiff.writeUInt32LE(8, 4);
  tiff.writeUInt16LE(2, 8);
  // ImageDescription, ASCII, behind the directory; then Orientation.
  tiff.writeUInt16LE(0x010e, 10);
  tiff.writeUInt16LE(2, 12);
  tiff.writeUInt32LE(text.length, 14);
  tiff.writeUInt32LE(tiff.length, 18);
  tiff.writeUInt16LE(0x0112, 22);
  tiff.writeUInt16LE(3, 24);
  tiff.writeUInt32LE(1, 26);
  tiff.writeUInt16LE(6, 30);
  const body = Buffer.concat([Buffer.from("Exif\0\0"), tiff, text]);
  const head = Buffer.from([0xff, 0xe1, 0, 0]);
  head.writeUInt16BE(body.length + 2, 2);
  return Buffer.concat([head, body]);
}

/** What `cleanMedia` writes, put together, and what it says it is. */
async function cleaned(bytes: Uint8Array, kind: "video" | "audio") {
  let content = Buffer.alloc(0);
  const written = new WritableStream<StreamTargetChunk>({
    write({ data, position }) {
      const end = position + data.length;
      if (end > content.length)
        content = Buffer.concat([content, Buffer.alloc(end - content.length)]);
      content.set(data, position);
    },
  });
  const contentType = await cleanMedia(new BufferSource(bytes), written, kind);
  return { content: new Uint8Array(content), contentType };
}

describe("what a file says of its owner", () => {
  it("goes from a photo, which stays turned the way it was", async () => {
    const taken = new Uint8Array(
      Buffer.concat([photo.slice(0, 2), exif(), photo.slice(2), Buffer.from(PLACE)]),
    );
    expect(has(taken, PLACE)).toBe(true);
    const { content, contentType } = await cleanImage(taken);
    expect(contentType).toBe("image/jpeg");
    expect(has(content, PLACE)).toBe(false);
    // Orientation 6, big or little endian.
    const orientation = Buffer.from(content).toString("hex");
    expect(orientation).toMatch(/0112000300000001 ?0006|120103000100000006/);
    // The picture itself is the same, byte for byte.
    const scan = (bytes: Uint8Array) => {
      const buffer = Buffer.from(bytes);
      return buffer.subarray(buffer.indexOf(Buffer.from([0xff, 0xda])), buffer.lastIndexOf(0xd9));
    };
    expect(scan(content).equals(scan(photo))).toBe(true);
  });

  it("goes from a video, whose picture and sound stay", async () => {
    const target = new BufferTarget();
    const tagged = await Conversion.init({
      input: new Input({ source: new BufferSource(video), formats: ALL_FORMATS }),
      output: new Output({ format: new Mp4OutputFormat(), target }),
      tags: { title: "Aoi's flat", comment: PLACE },
      showWarnings: false,
    });
    await tagged.execute();
    const taken = new Uint8Array(target.buffer as ArrayBuffer);
    expect(has(taken, PLACE)).toBe(true);
    const { content, contentType } = await cleaned(taken, "video");
    expect(contentType).toBe("video/mp4");
    expect(has(content, PLACE) || has(content, "Aoi's flat")).toBe(false);
    const read = async (bytes: Uint8Array) => {
      const input = new Input({ source: new BufferSource(bytes), formats: ALL_FORMATS });
      const track = await input.getPrimaryVideoTrack();
      return [await input.computeDuration(), track?.codec, track?.displayWidth];
    };
    expect(await read(content)).toEqual(await read(taken));
  });

  it("is not guessed at: what cannot be taken apart is refused", async () => {
    const text = new TextEncoder().encode("not a picture");
    await expect(cleanImage(text)).rejects.toBeInstanceOf(CannotClean);
    await expect(cleanImage(photo.slice(0, 100))).rejects.toBeInstanceOf(CannotClean);
    await expect(cleaned(text, "video")).rejects.toBeInstanceOf(CannotClean);
  });

  it("is not blamed on the file when there is no room for the clean one", async () => {
    const full = new WritableStream<StreamTargetChunk>({
      write: () => Promise.reject(new Error("no room")),
    });
    await expect(cleanMedia(new BufferSource(video), full, "video")).rejects.toThrow("no room");
  });
});
