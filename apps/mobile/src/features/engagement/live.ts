import { type Subject, subjectTopic } from "@tokuly/core/engagement";
import { useCardTopic } from "#/lib/card-topic";
import { useEngagement } from "./data";

/**
 * Keeps the counts of `subject` live while the caller is on screen: follows its topic, once its
 * UUID is known from its engagement (`subject` may name it by its short ID). The pushed counts are
 * applied by `background.tsx`. The web's `useSubjectLive`.
 */
export function useSubjectLive(subject: Subject, enabled = true): void {
  const { data } = useEngagement(subject, enabled);
  useCardTopic(enabled && data ? subjectTopic(subject.type, data.subjectId) : undefined);
}
