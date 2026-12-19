import { useQueryClient } from "@tanstack/react-query";
import { followReplacedFile } from "@tokuly/core/video";
import { useEffect, useRef } from "react";
import { realtime } from "#/lib/realtime";

/**
 * Keeps an open video on the file it plays, as on the web: when its owner
 * replaces the file, the video (cached under `videoKey`) is read again;
 * `onReplaced` runs first, so the player can note where it was. `videoId`
 * is the UUID.
 */
export function useReplacedFile(
  videoId: string | undefined,
  videoKey: string,
  onReplaced?: () => void,
): void {
  const queryClient = useQueryClient();
  const callback = useRef(onReplaced);
  useEffect(() => {
    callback.current = onReplaced;
  });
  useEffect(() => {
    if (!videoId) return;
    return followReplacedFile(queryClient, realtime(), videoId, videoKey, () =>
      callback.current?.(),
    );
  }, [queryClient, videoId, videoKey]);
}
