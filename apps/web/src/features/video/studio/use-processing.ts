import { useQueryClient } from "@tanstack/react-query";
import { type media, video } from "@tokuly/api";
import pRetry from "p-retry";
import { useEffect, useState } from "react";
import { waitForAsset } from "#/lib/upload";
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
  const [asset, setAsset] = useState<media.Asset>();
  const assetId = item?.studio?.assetId;
  const processing = item?.summary?.processing === ProcessingState.PROCESSING;

  useEffect(() => {
    if (!processing || !assetId) return;
    const abort = new AbortController();
    const queryKey = videoKeys.video(videoKey);
    const reread = () =>
      pRetry(
        async () => {
          await queryClient.invalidateQueries({ queryKey });
          const current = queryClient.getQueryData<video.Video>(queryKey);
          if (current?.summary?.processing === ProcessingState.PROCESSING)
            throw new Error("still processing");
        },
        { retries: 4, minTimeout: 1500, factor: 1.5, signal: abort.signal },
      ).catch(() => {});
    waitForAsset(assetId, setAsset, abort.signal).then(reread, reread);
    return () => abort.abort();
  }, [processing, assetId, queryClient, videoKey]);

  return asset?.id === assetId ? asset : undefined;
}
