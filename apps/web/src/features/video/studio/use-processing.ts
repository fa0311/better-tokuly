import { useQueryClient } from "@tanstack/react-query";
import { type media, video } from "@tokuly/api";
import pRetry from "p-retry";
import { useWatchedAsset } from "#/lib/withheld";
import { videoKeys } from "../api";

const { ProcessingState } = video;

/**
 * The upload of a video while it is processed, live; the video, which follows it a moment later, is
 * read again then (the push that says so may have been missed).
 */
export function useProcessing(
  item: video.Video | undefined,
  /** The ID the video's query is keyed by. */
  videoKey: string,
): media.Asset | undefined {
  const queryClient = useQueryClient();
  const processing = item?.summary?.processing === ProcessingState.PROCESSING;
  const queryKey = videoKeys.video(videoKey);
  return useWatchedAsset(processing ? item?.studio?.assetId || undefined : undefined, (signal) => {
    void pRetry(
      async () => {
        await queryClient.invalidateQueries({ queryKey });
        const current = queryClient.getQueryData<video.Video>(queryKey);
        if (current?.summary?.processing === ProcessingState.PROCESSING)
          throw new Error("still processing");
      },
      { retries: 4, minTimeout: 1500, factor: 1.5, signal },
    ).catch(() => {});
  });
}
