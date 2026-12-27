import type { QueryClient } from "@tanstack/query-core";
import type { notes } from "@tokuly/api";
import { lookAtAll, readEachBeside, reread } from "../query";
import type { NoteLoader } from "./batch";
import { mapNotes, patchNotes, withNumbersOf } from "./cache";
import { channelKeys } from "./channels";
import { clipKeys, listKeys, notesKeys } from "./keys";

/** The notes whose numbers wait to be read again, and whether a read of some is on its way. One per query client. */
const waiting = new WeakMap<QueryClient, { ids: Set<string>; reading: boolean }>();

/**
 * Whom the viewer sees changed by what they did (a block, a follow, or the end of one), and with it the numbers of
 * notes by anybody: they are as many as the lists behind them have for the viewer.
 *
 * Every note held has its numbers read again, and only its numbers change: no row comes, goes or moves, and a note
 * the viewer may not see any more stays until its list is read. What a read in flight brings is asked for again
 * too. The lists behind the numbers are read again, but for those with people to follow in their rows: a row that
 * comes in there would move the next button, so they are read when they are next shown.
 */
export function recountNotes(queryClient: QueryClient, load: NoteLoader): void {
  void reread(queryClient, [
    notesKeys.threads,
    ["notes", "note"],
    ["notes", "quotes"],
    clipKeys.all,
    ["notes", "lists", "of"],
    ["notes", "lists", "one"],
    ["notes", "channels", "one"],
  ]);
  for (const queryKey of [
    ["notes", "likers"],
    ["notes", "renoters"],
    ["notes", "lists", "members"],
    channelKeys.lists,
    listKeys.followed,
  ])
    void queryClient.invalidateQueries({ queryKey, refetchType: "none" });

  lookAtAll<unknown>(queryClient, notesKeys.all, (data) => {
    const ids = new Set<string>();
    mapNotes(data, (note) => {
      ids.add(note.id);
      return note;
    });
    if (ids.size > 0) readNumbers(queryClient, load, ids);
  });
}

/**
 * Reads the numbers of `ids`. Those asked for while a read is on its way are read after it, in one go: several
 * people followed one after the other do not read every note once for each.
 */
function readNumbers(queryClient: QueryClient, load: NoteLoader, ids: ReadonlySet<string>): void {
  let queue = waiting.get(queryClient);
  if (!queue) {
    queue = { ids: new Set(), reading: false };
    waiting.set(queryClient, queue);
  }
  for (const id of ids) queue.ids.add(id);
  if (!queue.reading) void readWaiting(queryClient, load, queue);
}

async function readWaiting(
  queryClient: QueryClient,
  load: NoteLoader,
  queue: { ids: Set<string>; reading: boolean },
): Promise<void> {
  queue.reading = true;
  // What is found in the same moment, query by query, goes into one read.
  await Promise.resolve();
  while (queue.ids.size > 0) {
    const ids = [...queue.ids];
    queue.ids.clear();
    try {
      const answers = await readEachBeside(queryClient, ids.map(notesKeys.noteChanges), () =>
        Promise.all(ids.map(load)),
      );
      patchNotes(
        queryClient,
        new Map(
          answers.flatMap((fresh) =>
            fresh ? [[fresh.id, (note: notes.Note) => withNumbersOf(note, fresh)] as const] : [],
          ),
        ),
      );
    } catch {
      // Not read: the numbers stay as they were until the notes are next read.
    }
  }
  queue.reading = false;
}
