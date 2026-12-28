import { createHash } from "node:crypto";

/** A rectangle of the screen, in its pixels. */
export interface Bounds {
  left: number;
  top: number;
  right: number;
  bottom: number;
}

/** Android's `screencap` without `-p`: width, height, format and colour space, then four bytes a pixel. */
const HEADER = 16;

/**
 * A hash of the pixels of a `screencap`, those in `hidden` left out; `null` when it is not a whole
 * picture. `adb exec-out` ends well also when the command on the device did not, so a picture that
 * was cut off arrives as a success and only its length tells.
 */
export function pixelHash(raw: Buffer, hidden: (Bounds | null | undefined)[]): string | null {
  if (raw.length < HEADER) return null;
  const width = raw.readUInt32LE(0);
  const height = raw.readUInt32LE(4);
  if (raw.length !== HEADER + width * height * 4) return null;
  for (const part of hidden) {
    if (!part) continue;
    const right = Math.min(part.right, width);
    for (let y = Math.max(0, part.top); y < Math.min(part.bottom, height); y += 1)
      raw.fill(0, HEADER + (y * width + part.left) * 4, HEADER + (y * width + right) * 4);
  }
  return createHash("md5").update(raw).digest("hex");
}

/** Whether a PNG arrived to its end: its last chunk is the empty `IEND`. */
export const wholePng = (png: Buffer): boolean =>
  png.subarray(1, 4).toString("latin1") === "PNG" &&
  png.subarray(-8, -4).toString("latin1") === "IEND";
