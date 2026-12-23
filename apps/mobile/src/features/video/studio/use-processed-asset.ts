import { useQueryClient } from "@tanstack/react-query";
import { type media, video } from "@tokuly/api";
import { videoKeys } from "@tokuly/core/video";
import { useWatchedAsset } from "#/lib/withheld";

const { ProcessingState } = video;

/** The upload while it is processed, live; the video, which follows it a moment later, is read again then. */
export function useProcessedAsset(
  item: video.Video | undefined,
  videoKey: string,
): media.Asset | undefined {
  const queryClient = useQueryClient();
  const processing = item?.summary?.processing === ProcessingState.PROCESSING;
  return useWatchedAsset(
    processing ? item?.studio?.assetId || undefined : undefined,
    async (signal) => {
      const queryKey = videoKeys.video(videoKey);
      for (let attempt = 0; attempt < 5 && !signal.aborted; attempt++) {
        await queryClient.invalidateQueries({ queryKey });
        const current = queryClient.getQueryData<video.Video>(queryKey);
        if (current?.summary?.processing !== ProcessingState.PROCESSING) return;
        await new Promise((resolve) => setTimeout(resolve, 1500 * 1.5 ** attempt));
      }
    },
  );
}
