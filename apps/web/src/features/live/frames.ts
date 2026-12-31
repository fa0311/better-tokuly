import type { QueryClient } from "@tanstack/react-query";
import { live } from "@tokuly/api";
import { pushedEncoder, pushedStream, storeClip } from "@tokuly/core/live";
import { LIVE_ANSWERS } from "@tokuly/core/live/answers";
import { say } from "#/lib/say";

/**
 * What the live domain tells one person, wherever they are in the app: a clip
 * they cut finished (or failed), and their own stream changed (went on air
 * from OBS, ended, got its archive) or its encoder came or went. Loaded with the first such event.
 */
export function applyOwnLiveEvent(
  queryClient: QueryClient,
  event: live.LiveEvent["event"],
  clipPage: { isOpen(shortId: string): boolean; open(shortId: string): void },
): void {
  if (event.case === "clipUpdated") {
    const clip = event.value;
    storeClip(queryClient, clip);
    // Its own page, when that is what is open, shows it by itself.
    if (clipPage.isOpen(clip.shortId)) return;
    if (clip.status === live.ClipStatus.READY)
      say(
        LIVE_ANSWERS,
        "clip.readyToast",
        { title: clip.title },
        { step: () => clipPage.open(clip.shortId) },
      );
    else if (clip.status === live.ClipStatus.FAILED)
      say(LIVE_ANSWERS, "clip.failedToast", { title: clip.title });
  } else if (event.case === "streamUpdated") {
    pushedStream(queryClient, event.value);
  } else if (event.case === "encoderState") {
    pushedEncoder(queryClient, event.value);
  }
}
