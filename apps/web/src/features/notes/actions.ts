import { type QueryClient, useQueryClient } from "@tanstack/react-query";
import type { MessageInitShape, notes } from "@tokuly/api";
import {
  type Audience,
  addPostedNote,
  audienceFields,
  countsBefore,
  deleteNote,
  notesKeys,
  patchNote,
  showVisibility,
  toggleNote,
} from "@tokuly/core/notes";
import { NOTES_ANSWERS } from "@tokuly/core/notes/answers";
import { toast } from "sonner";
import { errorMessage } from "#/lib/errors";
import { say } from "#/lib/say";
import { useMe } from "#/stores/session";
import { loadNote, markNoteDeleted, noteClient, readCardAgain } from "./api";
import { openCompose } from "./compose-store";

/**
 * Likes a note or takes the like back. The heart and the count move at
 * once; the server's numbers replace the guess, a refusal undoes it.
 */
export function useLike(): (note: notes.Note) => Promise<void> {
  const queryClient = useQueryClient();
  return async (note) => {
    try {
      await toggleNote(queryClient, noteClient(), note, "like");
    } catch (error) {
      toast.error(errorMessage(error, { namespace: "notes" }));
    }
  };
}

/** Renotes a public note to the viewer's friends, or takes the renote back. */
export function useRenote(): (note: notes.Note) => Promise<void> {
  const queryClient = useQueryClient();
  return async (note) => {
    try {
      const renoted = await toggleNote(queryClient, noteClient(), note, "renote");
      say(NOTES_ANSWERS, renoted ? "toast.renoted" : "toast.renoteUndone");
    } catch (error) {
      toast.error(errorMessage(error, { namespace: "notes" }));
    }
  };
}

/** Deletes one of the viewer's notes; `false` when it was refused. */
export function useDeleteNote(): (note: notes.Note) => Promise<boolean> {
  const queryClient = useQueryClient();
  return async (note) => {
    try {
      await deleteNote(queryClient, noteClient(), note.id, { held: note, hide: markNoteDeleted });
    } catch (error) {
      toast.error(errorMessage(error, { namespace: "notes" }));
      return false;
    }
    say(NOTES_ANSWERS, "toast.deleted");
    return true;
  };
}

/**
 * Asks Tokuly Bot again what a note of the viewer asks. The card is then read again, in turn with what is pushed: the
 * answer may be there before the server has said that it was asked.
 */
export function useAskBotAgain(): (noteId: string) => Promise<void> {
  const queryClient = useQueryClient();
  return async (noteId) => {
    try {
      await noteClient().askBotAgain({ noteId });
    } catch (error) {
      toast.error(errorMessage(error, { namespace: "notes" }));
      return;
    }
    await readCardAgain(queryClient, noteId);
  };
}

/** Opens the composer to answer a note of which only the ID is at hand; says so when it is gone. */
export async function answerNote(noteId: string): Promise<void> {
  const replyTo = await loadNote(noteId);
  if (replyTo) openCompose({ replyTo });
  else say(NOTES_ANSWERS, "common:state.gone");
}

/** Pins a note to the viewer's profile (up to five) or takes it off. */
export function usePin(): (note: notes.Note, pinned: boolean) => Promise<void> {
  const queryClient = useQueryClient();
  const me = useMe();
  return async (note, pinned) => {
    try {
      if (pinned) await noteClient().pinNote({ noteId: note.id });
      else await noteClient().unpinNote({ noteId: note.id });
    } catch (error) {
      toast.error(errorMessage(error, { namespace: "notes" }));
      return;
    }
    patchNote(queryClient, note.id, (current) => ({ ...current, pinned }));
    if (me?.user)
      void queryClient.invalidateQueries({ queryKey: notesKeys.userTimelines(me.user.id) });
    say(NOTES_ANSWERS, pinned ? "toast.pinned" : "toast.unpinned");
  };
}

/** Changes who may see one of the viewer's notes. The audience the server applied is what the card then shows. */
export function useSetVisibility(): (note: notes.Note, audience: Audience) => Promise<boolean> {
  const queryClient = useQueryClient();
  return async (note, audience) => {
    try {
      const response = await noteClient().setNoteVisibility({
        noteId: note.id,
        ...audienceFields(audience),
      });
      showVisibility(queryClient, response.note);
      say(NOTES_ANSWERS, "toast.visibilityChanged");
      return true;
    } catch (error) {
      toast.error(errorMessage(error, { namespace: "notes" }));
      return false;
    }
  };
}

export type NewNote = MessageInitShape<typeof notes.CreateNoteRequestSchema>;

/** Posts a note. `idempotencyKey` makes a retry after a lost answer safe. */
export async function postNote(queryClient: QueryClient, request: NewNote): Promise<notes.Note> {
  const before = countsBefore(queryClient, request);
  const response = await noteClient().createNote(request);
  const note = response.note!;
  addPostedNote(queryClient, note, before);
  return note;
}
