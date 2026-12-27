import { largestRendition, type PixelSize } from "@tokuly/core/media";
import { NetworkStateType, useNetworkState } from "expo-network";
import type { BufferOptions, VideoPlayer } from "expo-video";
import { useEffect } from "react";
import { PixelRatio, useWindowDimensions } from "react-native";

/**
 * For a player of a file as it was recorded, which can be 100 Mbit/s, or of a video in whatever quality it
 * has, up to 4K (`useRenditionLimit` holds the others to the screen's): Android's player otherwise holds
 * about 130 MB of it in a heap that is as small as 192 MB, and the app ends.
 */
export const RECORDED_BUFFER: BufferOptions = { maxBufferBytes: 32 * 1024 * 1024 };

/**
 * Keeps a player to the renditions this screen can show (turned to the video's side, as full
 * screen does) and the connection is worth: no 4K on a phone, 1080p at most on mobile data.
 * Within them the platform's player starts and moves by the throughput it measures.
 */
export function useRenditionLimit(
  player: VideoPlayer,
  video: Partial<PixelSize> | undefined,
): void {
  const screen = useWindowDimensions();
  const cellular = useNetworkState().type === NetworkStateType.CELLULAR;
  const { width = 0, height = 0 } = video ?? {};
  const sides = [screen.width, screen.height].map((side) =>
    PixelRatio.getPixelSizeForLayoutSize(side),
  );
  const [short, long] = [Math.min(...sides), Math.max(...sides)];
  const box = width > height ? { width: long, height: short } : { width: short, height: long };
  const limit = largestRendition({ width, height }, box, { cellular });
  const [maxWidth, maxHeight] = [limit?.width, limit?.height];
  useEffect(() => {
    player.maxResolution = maxWidth && maxHeight ? { width: maxWidth, height: maxHeight } : null;
  }, [player, maxWidth, maxHeight]);
}
