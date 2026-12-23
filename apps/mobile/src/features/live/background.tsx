import { type QueryClient, useQueryClient } from "@tanstack/react-query";
import { live } from "@tokuly/api";
import { liveKeys, pushedEncoder, pushedStream } from "@tokuly/core/live";
import { router } from "expo-router";
import { useEffect } from "react";
import { toast } from "#/components/toast";
import i18n from "#/lib/i18n";
import { realtime } from "#/lib/realtime";

/**
 * A clip the viewer cut finished or failed (`LiveEvent.clip_updated`, to its creator only): the
 * clip's page shows it at once, the lists of clips are read again, and a toast says so wherever
 * the person is. Someone else looking at a clip still being cut gets no event: the clip's page
 * asks again by itself.
 */
export function applyClipUpdated(queryClient: QueryClient, clip: live.Clip): void {
  queryClient.setQueryData(liveKeys.clip(clip.shortId), clip);
  queryClient.setQueryData(liveKeys.clip(clip.id), clip);
  void queryClient.invalidateQueries({ queryKey: ["live", "clip", "list"] });
  if (clip.status === live.ClipStatus.READY)
    toast.success(i18n.t("live:clip.readyToast", { title: clip.title }), {
      action: {
        label: i18n.t("live:clip.open"),
        onClick: () => router.push(`/clip/${clip.shortId}` as never),
      },
    });
  else if (clip.status === live.ClipStatus.FAILED)
    toast.error(i18n.t("live:clip.failedToast", { title: clip.title }));
}

/** Runs while someone is signed in, on every screen: what the live domain tells this one person. */
export default function LiveBackground() {
  const queryClient = useQueryClient();
  useEffect(() => {
    const client = realtime();
    const off = client.onFrame((frame) => {
      // Topic frames belong to the room that subscribed.
      if (frame.topic || frame.body.case !== "live") return;
      const event = frame.body.value.event;
      if (event.case === "clipUpdated") applyClipUpdated(queryClient, event.value);
      // Their own stream, wherever they are: its form is open without its room.
      else if (event.case === "streamUpdated") pushedStream(queryClient, event.value);
      else if (event.case === "encoderState") pushedEncoder(queryClient, event.value);
    });
    client.start();
    return off;
  }, [queryClient]);
  return null;
}
