import { EMOJI_IMAGE_TYPES } from "@tokuly/core/emoji/rules";
import { File } from "expo-file-system";
import { ImageManipulator, SaveFormat } from "expo-image-manipulator";
import type { LocalMedia } from "#/features/media/posts";
import { JPEG_QUALITY } from "#/features/media/prepare";
import type { LocalFile } from "#/features/media/upload";

/** A photo is redrawn to fit in this many pixels: more than an emoji is ever shown at. */
const SIDE = 512;
/** Kinds that may move: redrawing one would leave only its first frame. */
const MOVING = ["image/gif", "image/webp", "image/apng"];

/**
 * The picture as the server takes it: as it is when its kind and size are accepted, otherwise
 * (a photo of the phone, HEIC) drawn again within 512 px, a PNG with its transparency.
 * `undefined` for an animation over the limit, which only its maker can make smaller.
 */
export async function emojiPicture(
  picture: LocalMedia,
  maxBytes: number,
): Promise<LocalFile | undefined> {
  const { uri, name, contentType: type } = picture;
  const fits = new File(uri).size <= maxBytes;
  if (fits && EMOJI_IMAGE_TYPES.includes(type)) return { uri, name, type };
  if (MOVING.includes(type)) return undefined;
  const decoded = await ImageManipulator.manipulate(uri, { maxWidth: SIDE * 2 }).renderAsync();
  const scale = Math.min(1, SIDE / Math.max(decoded.width, decoded.height));
  const drawn = await ImageManipulator.manipulate(decoded)
    .resize({
      width: Math.max(1, Math.round(decoded.width * scale)),
      height: Math.max(1, Math.round(decoded.height * scale)),
    })
    .renderAsync();
  const png = type === "image/png";
  const saved = await drawn.saveAsync({
    format: png ? SaveFormat.PNG : SaveFormat.JPEG,
    compress: JPEG_QUALITY,
  });
  return {
    uri: saved.uri,
    name: png ? "emoji.png" : "emoji.jpg",
    type: png ? "image/png" : "image/jpeg",
  };
}
