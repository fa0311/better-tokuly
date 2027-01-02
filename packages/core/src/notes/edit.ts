import type { notes } from "@tokuly/api";
import type { ClientSource } from "../query";
import { notesKeys } from "./keys";

type Notes = ClientSource<typeof notes.NoteService>;

/**
 * Editing a note, the same on every app: its words, its content warning
 * and whether it is for adults only change within the hour after posting (the server says when with
 * `viewer.canEdit`); its pictures keep their alt texts and marks; every
 * earlier version is kept.
 */

/** What of a note its editor changes. */
export interface NoteEdit {
  text: string;
  /** The words of its content warning. */
  warning: string;
  adultsOnly: boolean;
}

/** What the form of an edit holds of a note. */
export const editOf = (note: notes.Note): NoteEdit => ({
  text: note.text,
  warning: note.contentWarningText,
  adultsOnly: note.adultsOnly,
});

/** What `EditNote` takes: what was edited since `before`, the attachments as they are. */
export function editRequest(
  note: notes.Note,
  { text, warning, adultsOnly }: NoteEdit,
  before: NoteEdit = editOf(note),
) {
  return {
    noteId: note.id,
    text,
    contentWarning: note.contentWarning,
    contentWarningText: warning,
    // Only when it was changed: a moderator's mark is not the author's to send back.
    ...(adultsOnly !== before.adultsOnly && { adultsOnly }),
    attachmentDetails: note.attachmentDetails.map(({ assetId, altText, sensitive }) => ({
      assetId,
      altText,
      sensitive,
    })),
  };
}

/** Whether an edit changes anything of what was there `before`. */
export function editChanges(before: NoteEdit, { text, warning, adultsOnly }: NoteEdit): boolean {
  return text !== before.text || warning !== before.warning || adultsOnly !== before.adultsOnly;
}

/** A note's earlier versions, newest first. */
export function noteEditsQuery(client: Notes, noteId: string) {
  return {
    queryKey: notesKeys.edits(noteId),
    queryFn: async () => (await client().listNoteEdits({ noteId })).edits,
  };
}
