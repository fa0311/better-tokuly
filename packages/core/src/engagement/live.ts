import type { QueryClient } from "@tanstack/query-core";
import type { CardTopics } from "../query";
import { rereadCounters } from "./cache";
import { type Subject, subjectTopic } from "./model";

/**
 * Follows the topic of a card's subject (`subject.id`: its UUID) until the returned function is called, so that its
 * counters arrive live. Its numbers are read again once the topic takes effect, the cards of a list in one request:
 * what changed between the card's first read and then was pushed to nobody here. `readAgain` reads what else the
 * topic tells of.
 */
export function followSubject(
  topics: Pick<CardTopics, "follow">,
  queryClient: QueryClient,
  { type, id }: Subject,
  readAgain?: () => void,
): () => void {
  return topics.follow(subjectTopic(type, id), () => {
    void rereadCounters(queryClient, type, id);
    readAgain?.();
  });
}
