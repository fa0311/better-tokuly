import type { common } from "@tokuly/api";
import { imageUrl } from "@tokuly/core/media";
import { PixelRatio } from "react-native";
import { mediaUrl } from "./config";

/** The rendition of `image` for a box of `points` on this screen, as an address the app can load. */
export function pictureUrl(image: common.Image | undefined, points: number): string | undefined {
  return mediaUrl(imageUrl(image, points, PixelRatio.get()));
}
