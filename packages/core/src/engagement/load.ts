import { common, type engagement } from "@tokuly/api";
import type { ClientSource } from "../query";
import { together } from "../query/together";
import { type Engagement, type Subject, subjectKey, toEngagement } from "./model";

/** `BatchGetEngagement` takes at most this many subjects. */
const BATCH_LIMIT = 100;

/**
 * The engagement of one subject. Calls made in the same moment, every card of a list being drawn,
 * travel together (`together`): one `BatchGetEngagement` request per subject type. `null` when the
 * subject is gone or hidden from the caller.
 */
export function engagementLoader(
  client: ClientSource<typeof engagement.EngagementService>,
): (subject: Subject) => Promise<Engagement | null> {
  const ask = async (subjects: readonly Subject[]): Promise<(Engagement | null)[]> => {
    const response = await client().batchGetEngagement({ subjects: [...subjects] });
    const found = new Map<string, Engagement>();
    for (const item of response.engagements) {
      const type = item.subject?.type ?? common.SubjectType.UNSPECIFIED;
      // Answers are matched by the ID as it was asked (a short ID stays a short ID).
      found.set(`${type}:${item.requestedId || item.subject?.id}`, toEngagement(item));
    }
    // A subject missing from the answer is one the caller cannot see.
    return subjects.map((subject) => found.get(subjectKey(subject)) ?? null);
  };

  // One request per subject type: a batch is refused as a whole when it names a type no
  // domain serves (yet), and that must not take the notes next to it down as well.
  const ofType = new Map<common.SubjectType, (subject: Subject) => Promise<Engagement | null>>();
  return (subject) => {
    let load = ofType.get(subject.type);
    if (!load) {
      load = together(ask, { atOnce: BATCH_LIMIT, sameAs: subjectKey });
      ofType.set(subject.type, load);
    }
    return load(subject);
  };
}
