import { type QueryClient, useQueryClient } from "@tanstack/react-query";
import type { MessageInitShape, notes } from "@tokuly/api";
import {
  type Audience,
  addPostedNote,
  countsBefore,
  notesKeys,
  patchNote,
  settleDeletedNote,
  withConfirmed,
  withToggle,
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
    const liked = !note.viewer?.liked;
    patchNote(queryClient, note.id, (current) => withToggle(current, "like", liked));
    try {
      const response = liked
        ? await noteClient().likeNote({ noteId: note.id })
        : await noteClient().unlikeNote({ noteId: note.id });
      patchNote(queryClient, note.id, (current) =>
        withConfirmed(current, "like", liked, response.counters),
      );
      void queryClient.invalidateQueries({ queryKey: notesKeys.likers(note.id) });
    } catch (error) {
      // Take back only this tap: counts that moved meanwhile (other people, realtime) stay.
      patchNote(queryClient, note.id, (current) =>
        current.viewer?.liked === liked ? withToggle(current, "like", !liked) : current,
      );
      toast.error(errorMessage(error, { namespace: "notes" }));
    }
  };
}

/** Renotes a public note to the viewer's friends, or takes the renote back. */
export function useRenote(): (note: notes.Note) => Promise<void> {
  const queryClient = useQueryClient();
  return async (note) => {
    const renoted = !note.viewer?.renoted;
    patchNote(queryClient, note.id, (current) => withToggle(current, "renote", renoted));
    try {
      const response = renoted
        ? await noteClient().renoteNote({ noteId: note.id })
        : await noteClient().undoRenote({ noteId: note.id });
      patchNote(queryClient, note.id, (current) =>
        withConfirmed(current, "renote", renoted, response.counters),
      );
      void queryClient.invalidateQueries({ queryKey: notesKeys.renoters(note.id) });
      say(NOTES_ANSWERS, renoted ? "toast.renoted" : "toast.renoteUndone");
    } catch (error) {
      patchNote(queryClient, note.id, (current) =>
        current.viewer?.renoted === renoted ? withToggle(current, "renote", !renoted) : current,
      );
      toast.error(errorMessage(error, { namespace: "notes" }));
    }
  };
}

/** Deletes one of the viewer's notes, of which only the ID may be at hand. It disappears from every list on screen. */
export async function deleteNote(
  queryClient: QueryClient,
  noteId: string,
  held?: notes.Note,
): Promise<void> {
  const note = held ?? (await loadNote(noteId));
  const before = countsBefore(queryClient, {
    replyToId: note?.replyTo?.noteId,
    quoteOfId: note?.quote?.noteId,
  });
  await noteClient().deleteNote({ noteId });
  markNoteDeleted(noteId);
  if (note) settleDeletedNote(queryClient, note, before);
}

export function useDeleteNote(): (note: notes.Note) => Promise<boolean> {
  const queryClient = useQueryClient();
  return async (note) => {
    try {
      await deleteNote(queryClient, note.id, note);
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
        visibility: audience.visibility,
        circleId: audience.circleId ?? "",
        directUserIds: audience.directUserIds ?? [],
      });
      const applied = response.note;
      patchNote(queryClient, note.id, (current) =>
        applied
          ? {
              ...current,
              visibility: applied.visibility,
              circleId: applied.circleId,
              directRecipients: applied.directRecipients,
              viewer: applied.viewer,
              // Gone when more people see it.
              botAnswer: applied.botAnswer,
            }
          : current,
      );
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
