import { useQueryClient } from "@tanstack/react-query";
import { rereadOnWelcome } from "@tokuly/core/query";
import { useEffect } from "react";
import { realtime } from "#/lib/realtime";
import { applyReviewQueue, moderationKeys } from "./moderation";

/** Runs while someone is signed in: the comments waiting for their review are counted live. */
export default function CommentsBackground() {
  const queryClient = useQueryClient();
  useEffect(() => {
    const client = realtime();
    const offWelcome = rereadOnWelcome(queryClient, client, [
      moderationKeys.heldCount,
      moderationKeys.received,
    ]);
    const off = client.onFrame((frame) => {
      if (frame.body.case === "engagement") applyReviewQueue(queryClient, frame.body.value);
    });
    client.start();
    return () => {
      offWelcome();
      off();
    };
  }, [queryClient]);
  return null;
}
