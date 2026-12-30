import { useQueryClient } from "@tanstack/react-query";
import {
  type Arriving,
  followThread,
  letIn,
  NONE_WAITING,
  type Waiting,
  withWaiting,
} from "@tokuly/core/comments/thread";
import type { Subject } from "@tokuly/core/engagement";
import { pushTo } from "@tokuly/core/query";
import { useEffect, useEffectEvent, useState } from "react";
import { realtime } from "#/lib/realtime";
import { commentClient, commentKeys } from "./api";

/**
 * Follows a subject's thread while it is on screen (`followThread`); without `uuid` nothing is subscribed.
 * Of what arrives, `waiting` is what `atOnce` did not let show at once, until `letIn` does.
 */
export function useThreadRealtime(
  subject: Subject,
  uuid: string | undefined,
  canModerate: boolean,
  atOnce: (...arriving: Parameters<Arriving>) => boolean,
): { waiting: Waiting; letIn(parentId: string): void } {
  const queryClient = useQueryClient();
  const [waiting, setWaiting] = useState(NONE_WAITING);
  const arriving = useEffectEvent<Arriving>((comment, parentId) => {
    if (!atOnce(comment, parentId))
      setWaiting((before) => withWaiting(before, comment.id, parentId));
  });
  const { type, id } = subject;
  useEffect(() => {
    if (uuid)
      return followThread(
        queryClient,
        realtime(),
        commentClient,
        { type, id },
        uuid,
        canModerate,
        (comment, parentId) => arriving(comment, parentId),
      );
  }, [queryClient, type, id, uuid, canModerate]);
  return {
    waiting,
    letIn: (parentId) => setWaiting((before) => letIn(before, parentId)),
  };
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
