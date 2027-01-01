import { useQueryClient } from "@tanstack/react-query";
import { followSubject, type Subject } from "@tokuly/core/engagement";
import { useEffect, useEffectEvent } from "react";
import { cardTopics } from "#/lib/card-topic";
import { useEngagement } from "./data";

/**
 * Follows a subject's topic while the calling component is mounted, so its counts (and, for notes, its own events)
 * arrive live (`followSubject`); `background.tsx` applies the pushed counts. `readAgain` reads what else the topic
 * tells of. `uuid` must be the subject's UUID; nothing happens while it is empty. The web's `useSubjectTopic`.
 */
export function useSubjectTopic(
  type: Subject["type"],
  uuid: string | undefined,
  enabled = true,
  readAgain?: () => void,
): void {
  const queryClient = useQueryClient();
  const again = useEffectEvent(() => readAgain?.());
  useEffect(
    () =>
      uuid && enabled
        ? followSubject(cardTopics, queryClient, { type, id: uuid }, () => again())
        : undefined,
    [queryClient, type, uuid, enabled],
  );
}

/**
 * Keeps the counts of `subject` live while the caller is on screen, once its UUID is known from its engagement
 * (`subject` may name it by its short ID). The web's `useSubjectLive`.
 */
export function useSubjectLive(subject: Subject, enabled = true): void {
  const { data } = useEngagement(subject, enabled);
  useSubjectTopic(subject.type, data?.subjectId, enabled);
}
