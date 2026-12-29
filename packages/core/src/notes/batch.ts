import type { QueryClient } from "@tanstack/query-core";
import { type notes, toMillis } from "@tokuly/api";
import { type ClientSource, readBeside, readInTurn, reread } from "../query";
import { together } from "../query/together";
import { noteAgain, patchNote, withNumbersOf } from "./cache";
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

/**
 * Reads a note again: after a push that says so (`NotesEventEffect.refresh`), and by rule 1 for its topic
 * (`docs/domains/realtime.md#client-contract`): once the topic is in effect — or was refused, which is
 * what a note the viewer may no longer see gets — the note may have been deleted, edited, voted on
 * or answered between the read that showed it and the subscription.
 *
 * The answer, with what was pushed while it was on its way, takes the place of every cached copy. A copy
 * edited later than the answer keeps its words. The note's own query, if any, is read again (`reread`: a
 * read in flight may be older). Resolves to whether the note is gone, which the app then hides; asked for while
 * the note is being read, it is read once more after that, and who asked first is told.
 */
export async function readNoteAgain(
  queryClient: QueryClient,
  load: NoteLoader,
  noteId: string,
): Promise<boolean> {
  let gone = false;
  await readInTurn(queryClient, noteAgain(noteId), async () => {
    void reread(queryClient, [notesKeys.note(noteId)]);
    const fresh = await readBeside(queryClient, notesKeys.noteChanges(noteId), () => load(noteId));
    if (fresh)
      patchNote(queryClient, noteId, (note) =>
        toMillis(note.editedAt) > toMillis(fresh.editedAt) ? withNumbersOf(note, fresh) : fresh,
      );
    gone = fresh === null;
  });
  return gone;
}

/**
 * The same for a card: it is hidden when the note is gone. Not read, the next push, or the next time the topic
 * takes effect, tries again.
 */
export async function readCardAgain(
  queryClient: QueryClient,
  load: NoteLoader,
  noteId: string,
  hide: (noteId: string) => void,
): Promise<void> {
  const gone = await readNoteAgain(queryClient, load, noteId).catch(() => false);
  if (gone) hide(noteId);
}
