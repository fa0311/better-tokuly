import { needsConversion } from "@tokuly/core/chat";
import { ImageManipulator, SaveFormat } from "expo-image-manipulator";

/**
 * Quality of a JPEG the app writes: high enough that the server's own renditions, made from it,
 * look as if made from the original.
 */
export const JPEG_QUALITY = 0.95;

/** A larger photo is refused by the server (`MAX_PIXELS` of the media domain). */
const MAX_PIXELS = 64_000_000;
/** A larger file is only slower to send: the server keeps no more of a photo than `SENT_EDGE` holds. */
const MAX_BYTES = 10 * 1024 * 1024;
const SENT_EDGE = 4096;

interface Photo {
  uri: string;
  name: string;
  contentType: string;
  width?: number;
  height?: number;
  size?: number;
}

/**
 * A photo as it is uploaded. Untouched (the server strips what it carries and makes the
 * renditions) unless it cannot be: a format the server does not decode (HEIC) becomes a JPEG in
 * full size; one too large to be taken, or with more than `edge` asked for by a surface that shows
 * it small, is scaled down first. Animations (GIF, WebP) are never redrawn. Rejects when the
 * device cannot decode it.
 */
export async function preparePhoto<T extends Photo>(
  photo: T,
  { edge }: { edge?: number } = {},
): Promise<T> {
  const { width = 0, height = 0, size = 0, contentType } = photo;
  const undecodable = needsConversion(contentType);
  const still = undecodable || /^image\/(jpe?g|png)$/i.test(contentType);
  const tooLarge = width * height > MAX_PIXELS || size > MAX_BYTES;
  const longest = edge ?? (tooLarge ? SENT_EDGE : undefined);
  const shrinks = longest !== undefined && (Math.max(width, height) > longest || tooLarge);
  if (!still || !(undecodable || shrinks)) return photo;

  // Scaled while it is decoded, so that the full size never sits in memory.
  const limit = longest === undefined ? {} : { maxWidth: longest, maxHeight: longest };
  const image = await ImageManipulator.manipulate(photo.uri, limit).renderAsync();
  const png = contentType === "image/png";
  const saved = await image.saveAsync({
    format: png ? SaveFormat.PNG : SaveFormat.JPEG,
    compress: JPEG_QUALITY,
  });
  return {
    ...photo,
    uri: saved.uri,
    name: `${photo.name.replace(/\.[^.]*$/, "") || "photo"}.${png ? "png" : "jpg"}`,
    contentType: png ? "image/png" : "image/jpeg",
    width: saved.width,
    height: saved.height,
    size: undefined,
  };
}
