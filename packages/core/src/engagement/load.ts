import { common, type engagement } from "@tokuly/api";
import type { ClientSource } from "../query";
import { type Engagement, type Subject, subjectKey, toEngagement } from "./model";

/** `BatchGetEngagement` takes at most this many subjects. */
const BATCH_LIMIT = 100;
/** How long the first call of a batch waits for the others of the same moment. */
const TOGETHER_MS = 10;

interface Waiter {
  subject: Subject;
  resolve(value: Engagement | null): void;
  reject(error: unknown): void;
}

/**
 * The engagement of one subject. Calls made in the same moment, every card of a list being drawn,
 * travel together: one `BatchGetEngagement` request per subject type. `null` when the subject is
 * gone or hidden from the caller.
 */
export function engagementLoader(
  client: ClientSource<typeof engagement.EngagementService>,
): (subject: Subject) => Promise<Engagement | null> {
  let waiting: Waiter[] = [];

  /** Loads one batch (subjects of one type, at most `BATCH_LIMIT`) and answers everyone waiting for one of them. */
  const loadChunk = async (chunk: Subject[], waiters: Waiter[]): Promise<void> => {
    const keys = new Set(chunk.map(subjectKey));
    const mine = waiters.filter((waiter) => keys.has(subjectKey(waiter.subject)));
    try {
      const response = await client().batchGetEngagement({ subjects: chunk });
      const found = new Map<string, Engagement>();
      for (const item of response.engagements) {
        const type = item.subject?.type ?? common.SubjectType.UNSPECIFIED;
        // Answers are matched by the ID as it was asked (a short ID stays a short ID).
        found.set(`${type}:${item.requestedId || item.subject?.id}`, toEngagement(item));
      }
      // A subject missing from the answer is one the caller cannot see.
      for (const waiter of mine) waiter.resolve(found.get(subjectKey(waiter.subject)) ?? null);
    } catch (error) {
      for (const waiter of mine) waiter.reject(error);
    }
  };

  const flush = (): void => {
    const waiters = waiting;
    waiting = [];
    const subjects = new Map(waiters.map(({ subject }) => [subjectKey(subject), subject])).values();
    // One request per subject type: a batch is refused as a whole when it names a type no
    // domain serves (yet), and that must not take the notes next to it down as well.
    const byType = new Map<common.SubjectType, Subject[]>();
    for (const subject of subjects)
      byType.set(subject.type, [...(byType.get(subject.type) ?? []), subject]);
    for (const group of byType.values())
      for (let from = 0; from < group.length; from += BATCH_LIMIT)
        void loadChunk(group.slice(from, from + BATCH_LIMIT), waiters);
  };

  return (subject) =>
    new Promise((resolve, reject) => {
      waiting.push({ subject, resolve, reject });
      if (waiting.length === 1) setTimeout(flush, TOGETHER_MS);
    });
}
