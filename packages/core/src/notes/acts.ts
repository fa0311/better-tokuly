import type { QueryClient } from "@tanstack/query-core";
import { common, type notes } from "@tokuly/api";
import type { Subject } from "../engagement";
import type { ClientSource } from "../query";
import { noteLoader } from "./batch";
import { countsBefore, patchNote, settleDeletedNote, withConfirmed, withToggle } from "./cache";
import { notesKeys } from "./keys";

/**
 * What a person does with a note, as both clients do it: the change shows at once where that is safe, the server's
 * answer takes its place, a refusal takes it back. The client is the one of the account that tapped, taken before
 * anything is awaited. A refusal is thrown on: each app says it in its own words.
 */
type Notes = ReturnType<ClientSource<typeof notes.NoteService>>;

/** A note as reactions, comments, shares and reports name it. */
export const noteSubject = (noteId: string): Subject => ({
  type: common.SubjectType.NOTE,
  id: noteId,
});

const MARKS = {
  like: { mine: "liked", people: notesKeys.likers },
  renote: { mine: "renoted", people: notesKeys.renoters },
} as const;

const send = {
  like: (client: Notes, noteId: string, on: boolean) =>
    on ? client.likeNote({ noteId }) : client.unlikeNote({ noteId }),
  renote: (client: Notes, noteId: string, on: boolean) =>
    on ? client.renoteNote({ noteId }) : client.undoRenote({ noteId }),
};

/** Likes or renotes a note, or takes it back when it was. Resolves to whether it is liked or renoted now. */
export async function toggleNote(
  queryClient: QueryClient,
  client: Notes,
  note: notes.Note,
  mark: keyof typeof MARKS,
): Promise<boolean> {
  const { mine, people } = MARKS[mark];
  const on = !note.viewer?.[mine];
  patchNote(queryClient, note.id, (current) => withToggle(current, mark, on));
  try {
    const { counters } = await send[mark](client, note.id, on);
    patchNote(queryClient, note.id, (current) => withConfirmed(current, mark, on, counters));
  } catch (error) {
    // Take back only this tap: counts that moved meanwhile (other people, realtime) stay.
    patchNote(queryClient, note.id, (current) =>
      current.viewer?.[mine] === on ? withToggle(current, mark, !on) : current,
    );
    throw error;
  }
  void queryClient.invalidateQueries({ queryKey: people(note.id) });
  return on;
}

/**
 * Deletes one of the viewer's notes, of which only the ID may be at hand; `hide` takes it off every list on screen.
 * `toDrafts` keeps what it said as a draft (削除して再編集).
 */
export async function deleteNote(
  queryClient: QueryClient,
  client: Notes,
  noteId: string,
  { held, hide, toDrafts }: { held?: notes.Note; hide(noteId: string): void; toDrafts?: boolean },
): Promise<void> {
  const note = held ?? (await noteLoader(() => client)(noteId));
  const before = countsBefore(queryClient, {
    replyToId: note?.replyTo?.noteId,
    quoteOfId: note?.quote?.noteId,
  });
  if (toDrafts) await client.redraftNote({ noteId });
  else await client.deleteNote({ noteId });
  hide(noteId);
  if (note) settleDeletedNote(queryClient, note, before);
  if (toDrafts) void queryClient.invalidateQueries({ queryKey: notesKeys.drafts });
}

/** The audience the server gave a note, on every card of it. */
export function showVisibility(queryClient: QueryClient, applied: notes.Note | undefined): void {
  if (!applied) return;
  const { visibility, circleId, directRecipients, viewer, botAnswer } = applied;
  patchNote(queryClient, applied.id, (current) => ({
    ...current,
    visibility,
    circleId,
    directRecipients,
    viewer,
    // Gone when more people see it.
    botAnswer,
  }));
}

/** Someone's renotes were hidden: the timelines and the list of who is muted are read again. */
export function renotesHidden(queryClient: QueryClient): void {
  void queryClient.invalidateQueries({ queryKey: notesKeys.timelines });
  void queryClient.invalidateQueries({ queryKey: notesKeys.mutes });
}
