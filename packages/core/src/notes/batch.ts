import type { QueryClient } from "@tanstack/query-core";
import { type notes, toMillis } from "@tokuly/api";
import { type ClientSource, readBeside, reread } from "../query";
import { together } from "../query/together";
import { patchNote } from "./cache";
import { notesKeys } from "./keys";

/** `BatchGetNotes` takes at most this many IDs. */
const BATCH_LIMIT = 100;

/** Reads one note by ID; `null` when it is gone or hidden from the viewer. */
export type NoteLoader = (noteId: string) => Promise<notes.Note | null>;

/**
 * Single notes, read in batches: the requests of the same moment (a list of
 * cards appearing, their topics taking effect) share one `BatchGetNotes` call.
 * One per app.
 */
export function noteLoader(client: ClientSource<typeof notes.NoteService>): NoteLoader {
  return together(
    async (noteIds) => {
      const response = await client().batchGetNotes({ noteIds: [...noteIds] });
      const found = new Map(response.notes.map((note) => [note.id, note]));
      return noteIds.map((id) => found.get(id) ?? null);
    },
    { atOnce: BATCH_LIMIT, sameAs: (id: string) => id },
  );
}

/** A read on its way, and the one that follows it. */
interface Turn {
  now: Promise<boolean>;
  next?: Promise<boolean>;
}

/** The reads of notes on their way, by note. */
const reading = new WeakMap<QueryClient, Map<string, Turn>>();

/**
 * Reads a note again: after a push that says so (`NotesEventEffect.refresh`), and by rule 1 for its topic
 * (`docs/domains/realtime.md#client-contract`): once the topic is in effect — or was refused, which is
 * what a note the viewer may no longer see gets — the note may have been deleted, edited, voted on or
 * answered between the read that showed it and the subscription.
 *
 * One read of a note at a time: asked for while one is on its way, it is read once more after that. Of two at
 * once the older answer could land in between and take the place of the newer one, and nothing in a note says
 * which is which.
 *
 * Resolves to whether the note is gone, which the app then hides.
 */
export function readNoteAgain(
  queryClient: QueryClient,
  load: NoteLoader,
  noteId: string,
): Promise<boolean> {
  const notesRead = reading.get(queryClient) ?? new Map<string, Turn>();
  reading.set(queryClient, notesRead);
  const start = (): Promise<boolean> => {
    const turn: Turn = {
      now: readNow(queryClient, load, noteId).finally(() => {
        if (!turn.next) notesRead.delete(noteId);
      }),
    };
    notesRead.set(noteId, turn);
    return turn.now;
  };
  const turn = notesRead.get(noteId);
  if (!turn) return start();
  turn.next ??= turn.now.then(start, start);
  return turn.next;
}

/**
 * The answer, with what was pushed while it was on its way, takes the place of every cached copy. A copy
 * edited later than the answer keeps its words. The note's own query, if any, is read again (`reread`: a
 * read in flight may be older).
 */
async function readNow(
  queryClient: QueryClient,
  load: NoteLoader,
  noteId: string,
): Promise<boolean> {
  void reread(queryClient, [notesKeys.note(noteId)]);
  const fresh = await readBeside(queryClient, notesKeys.noteChanges(noteId), () => load(noteId));
  if (fresh)
    patchNote(queryClient, noteId, (note) =>
      toMillis(note.editedAt) > toMillis(fresh.editedAt)
        ? { ...note, counters: fresh.counters, countersApart: fresh.countersApart }
        : fresh,
    );
  return fresh === null;
}
