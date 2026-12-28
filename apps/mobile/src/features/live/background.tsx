import { type QueryClient, useQueryClient } from "@tanstack/react-query";
import { live } from "@tokuly/api";
import { pushedEncoder, pushedStream, storeClip } from "@tokuly/core/live";
import { LIVE_ANSWERS } from "@tokuly/core/live/answers";
import { router } from "expo-router";
import { useEffect } from "react";
import { realtime } from "#/lib/realtime";
import { say } from "#/lib/say";

/**
 * A clip the viewer cut finished or failed (`LiveEvent.clip_updated`, to its creator only): the
 * clip's page shows it at once, the lists of clips are read again, and a toast says so wherever
 * the person is. Someone else looking at a clip still being cut gets no event: the clip's page
 * asks again by itself.
 */
export function applyClipUpdated(queryClient: QueryClient, clip: live.Clip): void {
  storeClip(queryClient, clip);
  if (clip.status === live.ClipStatus.READY)
    say(
      LIVE_ANSWERS,
      "clip.readyToast",
      { title: clip.title },
      { step: () => router.push(`/clip/${clip.shortId}` as never) },
    );
  else if (clip.status === live.ClipStatus.FAILED)
    say(LIVE_ANSWERS, "clip.failedToast", { title: clip.title });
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
