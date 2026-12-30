import { type Subject, subjectTopic } from "@tokuly/core/engagement";
import { CardTopics } from "@tokuly/core/query";
import { useEffect, useEffectEvent } from "react";
import { realtime } from "#/lib/realtime";
import { useEngagement } from "./api";

export const cardTopics = new CardTopics(realtime);

/**
 * Follows a realtime topic for as long as the calling card is mounted, within the budget
 * (`CardTopics`); nothing happens while it is empty. The engagement is not read again with
 * `readAgain`: every card would read its numbers twice, and the counters a card missed meanwhile
 * come right with the next push. `spare`: the caller is one of many rows.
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
 * counters (and, for notes, its own events) arrive live (`useCardTopic`).
 * `uuid` must be the subject's UUID; nothing happens while it is empty.
 */
export function useSubjectTopic(
  type: Subject["type"],
  uuid: string | undefined,
  enabled = true,
  readAgain?: () => void,
): void {
  useCardTopic(uuid && enabled ? subjectTopic(type, uuid) : undefined, readAgain);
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
