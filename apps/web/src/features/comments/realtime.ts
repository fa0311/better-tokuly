import { useQueryClient } from "@tanstack/react-query";
import { type Arriving, followThread } from "@tokuly/core/comments/thread";
import type { Subject } from "@tokuly/core/engagement";
import { pushTo } from "@tokuly/core/query";
import { useEffect, useEffectEvent } from "react";
import { loadEngagement } from "#/features/engagement";
import { realtime } from "#/lib/realtime";
import { commentClient, commentKeys } from "./api";

/**
 * Follows a subject's thread while it is on screen (`followThread`); without `uuid` nothing is subscribed.
 * `arriving` hears of what arrives before it is listed.
 */
export function useThreadRealtime(
  subject: Subject,
  uuid: string | undefined,
  canModerate: boolean,
  arriving: Arriving,
): void {
  const queryClient = useQueryClient();
  const hears = useEffectEvent(arriving);
  const { type, id } = subject;
  useEffect(() => {
    if (uuid)
      return followThread(
        queryClient,
        realtime(),
        commentClient,
        loadEngagement,
        { type, id },
        uuid,
        canModerate,
        (comment, parentId) => hears(comment, parentId),
      );
  }, [queryClient, type, id, uuid, canModerate]);
}

/**
 * Keeps the owner's review queue current: `review_queue_changed` is pushed
 * to the owner's own connections whenever the number of held comments moves.
 */
export function useReviewQueueRealtime(): void {
  const queryClient = useQueryClient();
  useEffect(() => {
    const client = realtime();
    const offFrame = client.onFrame((frame) => {
      if (frame.body.case !== "engagement" || frame.body.value.event.case !== "reviewQueueChanged")
        return;
      const held = Number(frame.body.value.event.value.heldCount);
      pushTo<number>(queryClient, commentKeys.heldCount, () => held);
      void queryClient.invalidateQueries({ queryKey: commentKeys.received });
    });
    client.start();
    return offFrame;
  }, [queryClient]);
}
