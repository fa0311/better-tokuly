import { useQueryClient } from "@tanstack/react-query";
import { followSubject, type Subject } from "@tokuly/core/engagement";
import { CardTopics } from "@tokuly/core/query";
import { useEffect, useEffectEvent } from "react";
import { realtime } from "#/lib/realtime";
import { useEngagement } from "./api";

export const cardTopics = new CardTopics(realtime);

/**
 * Follows a realtime topic for as long as the calling card is mounted, within the budget
 * (`CardTopics`); nothing happens while it is empty. `readAgain` reads what the topic tells of once it is
 * followed: what changed between the card's first read and then was pushed to nobody here. `spare`: the
 * caller is one of many rows.
 */
export function useCardTopic(
  topic: string | undefined,
  readAgain?: () => void,
  spare = false,
): void {
  const again = useEffectEvent(() => readAgain?.());
  useEffect(
    () => (topic ? cardTopics.follow(topic, () => again(), { spare }) : undefined),
    [topic, spare],
  );
}

/**
 * Follows a subject's topic while the calling component is mounted, so its
 * counters (and, for notes, its own events) arrive live (`followSubject`).
 * `readAgain` reads what else the topic tells of.
 * `uuid` must be the subject's UUID; nothing happens while it is empty.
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
 * Keeps the engagement of `subject` live while the caller is on screen.
 * Works with a short ID too: the topic is followed once the subject's UUID
 * is known from its engagement.
 */
export function useSubjectLive(subject: Subject | undefined, enabled = true): void {
  const { data } = useEngagement(subject);
  useSubjectTopic(subject?.type ?? 0, data?.subjectId, enabled && Boolean(subject));
}
