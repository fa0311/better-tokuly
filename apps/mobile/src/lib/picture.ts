import type { common } from "@tokuly/api";
import { imageUrl } from "@tokuly/core/media";
import { PixelRatio } from "react-native";
import { mediaUrl } from "./config";

/**
 * How wide the picture is that a player hands to the lock screen: always the same, since a player
 * given another address starts its video over, and the window's width changes while it plays.
 */
export const ARTWORK = 480;

/** The rendition of `image` for a box of `points` on this screen, as an address the app can load. */
export function pictureUrl(image: common.Image | undefined, points: number): string | undefined {
  return mediaUrl(imageUrl(image, points, PixelRatio.get()));
}
