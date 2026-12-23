import { largestRendition, type PixelSize } from "@tokuly/core/media";
import { NetworkStateType, useNetworkState } from "expo-network";
import type { VideoPlayer } from "expo-video";
import { useEffect } from "react";
import { PixelRatio, useWindowDimensions } from "react-native";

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
