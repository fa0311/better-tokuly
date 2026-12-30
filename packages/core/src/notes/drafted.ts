import { notesOf } from "../drafts/gone";
import type { CardTopics, TopicConnection } from "../query";

/** The notes with a draft whose topics are followed, those typed over last: a connection's topics are few. */
const FOLLOWED = 10;

/**
 * Keeps an eye on the notes that kept words answer or quote, on whatever screen the person is: a note's
 * deletion is told on its own topic alone. `readAgain` runs for each when its topic takes effect, and for those
 * beyond `FOLLOWED` when the connection opens, so what was deleted while the client was away is found too. The
 * client then forgets the words, as it does for any note it finds gone. Returns what ends it.
 */
export function followDraftedNotes({
  connection,
  topics,
  topicOf,
  keys,
  onChange,
  readAgain,
}: {
  connection: TopicConnection;
  topics: CardTopics;
  topicOf(noteId: string): string;
  /** The keys of the drafts kept (`draftKey`), the one typed last first. */
  keys(): readonly string[];
  /** Runs the listener whenever they may have changed; returns what ends that. */
  onChange(listener: () => void): () => void;
  readAgain(noteId: string): void;
}): () => void {
  const followed = new Map<string, () => void>();
  let others: string[] = [];
  const look = () => {
    const notes = notesOf(keys());
    const first = new Set(notes.slice(0, FOLLOWED));
    others = notes.slice(FOLLOWED);
    for (const [id, stop] of followed)
      if (!first.has(id)) {
        followed.delete(id);
        stop();
      }
    for (const id of first)
      if (!followed.has(id))
        followed.set(
          id,
          topics.follow(topicOf(id), () => readAgain(id)),
        );
  };
  const offChange = onChange(look);
  const offFrame = connection.onFrame(({ body }) => {
    if (body.case === "welcome") for (const id of others) readAgain(id);
  });
  look();
  return () => {
    offChange();
    offFrame();
    for (const stop of followed.values()) stop();
    followed.clear();
  };
}
