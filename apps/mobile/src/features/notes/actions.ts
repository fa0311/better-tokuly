import { type QueryClient, useQueryClient } from "@tanstack/react-query";
import { engagement, errorReason, type MessageInitShape, type notes } from "@tokuly/api";
import { AFTER, noteThings } from "@tokuly/core/actions";
import { engagementKeys } from "@tokuly/core/engagement";
import {
  type Audience,
  addPostedNote,
  audienceFields,
  countsBefore,
  deleteNote,
  noteSubject,
  notesKeys,
  patchNote,
  renotesHidden,
  showVisibility,
  toggleNote,
  voteInNote,
  withViewer,
} from "@tokuly/core/notes";
import { NOTES_ANSWERS } from "@tokuly/core/notes/answers";
import { router } from "expo-router";
import { toast } from "#/components/toast";
import { engagementClient } from "#/features/engagement/data";
import { useNextStep } from "#/features/engagement/next-step";
import { copyAndSay } from "#/lib/clipboard";
import { errorMessage } from "#/lib/errors";
import { say } from "#/lib/say";
import { asAccount, draftClient, markNoteDeleted, muteClient, noteClient } from "./data";
import { readCardAgain } from "./live";

/**
 * What the viewer does with a note. Each action takes its client before
 * the first await (the account that tapped is the one that acts, even if
 * another takes over meanwhile), shows the change at once where that is
 * safe, and takes it back when the server says no.
 */
const fail = (error: unknown): void => {
  toast.error(errorMessage(error, { namespace: "notes" }));
};

/** Likes a note or takes the like back: the heart and the count move at once. */
export function useLike(): (note: notes.Note) => Promise<void> {
  const queryClient = useQueryClient();
  return async (note) => {
    try {
      await toggleNote(queryClient, noteClient(), note, "like");
    } catch (error) {
      fail(error);
    }
  };
}

/** Renotes a note to the viewer's friends, or takes the renote back. */
export function useRenote(): (note: notes.Note) => Promise<void> {
  const queryClient = useQueryClient();
  return async (note) => {
    try {
      const renoted = await toggleNote(queryClient, noteClient(), note, "renote");
      say(NOTES_ANSWERS, renoted ? "toast.renoted" : "toast.renoteUndone");
    } catch (error) {
      fail(error);
    }
  };
}

/** Deletes one of the viewer's notes; `false` when it was refused. */
export function useDeleteNote(): (note: notes.Note) => Promise<boolean> {
  const queryClient = useQueryClient();
  return async (note) => {
    try {
      await deleteNote(queryClient, noteClient(), note.id, {
        held: note,
        hide: (noteId) => markNoteDeleted(queryClient, noteId),
      });
    } catch (error) {
      fail(error);
      return false;
    }
    say(NOTES_ANSWERS, "toast.deleted");
    return true;
  };
}

/** Pins a note to the viewer's profile (up to five) or takes it off. */
export function usePin(): (note: notes.Note, pinned: boolean) => Promise<void> {
  const queryClient = useQueryClient();
  return async (note, pinned) => {
    const client = noteClient();
    try {
      if (pinned) await client.pinNote({ noteId: note.id });
      else await client.unpinNote({ noteId: note.id });
    } catch (error) {
      return fail(error);
    }
    patchNote(queryClient, note.id, (current) => ({ ...current, pinned }));
    if (note.author)
      void queryClient.invalidateQueries({ queryKey: notesKeys.userTimelines(note.author.id) });
    say(NOTES_ANSWERS, pinned ? "toast.pinned" : "toast.unpinned");
  };
}

/**
 * Changes who may see one of the viewer's notes; the audience the server
 * applied is what the card then shows. `false` when it was refused (it said
 * why) or another account took over meanwhile.
 */
export function useSetVisibility(): (note: notes.Note, audience: Audience) => Promise<boolean> {
  const queryClient = useQueryClient();
  return async (note, audience) => {
    try {
      const response = await asAccount(() =>
        noteClient().setNoteVisibility({ noteId: note.id, ...audienceFields(audience) }),
      );
      if (!response) return false;
      showVisibility(queryClient, response.note);
      say(NOTES_ANSWERS, "toast.visibilityChanged");
      return true;
    } catch (error) {
      fail(error);
      return false;
    }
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
      if (!(await asAccount(() => noteClient().askBotAgain({ noteId })))) return;
    } catch (error) {
      return fail(error);
    }
    await readCardAgain(queryClient, noteId);
  };
}

/** Deletes one of the viewer's notes and keeps what it said as a draft (削除して再編集); resolves to whether it did. */
export function useRedraft(): (note: notes.Note) => Promise<boolean> {
  const queryClient = useQueryClient();
  return async (note) => {
    try {
      const done = await asAccount(async () => {
        await deleteNote(queryClient, noteClient(), note.id, {
          held: note,
          hide: (noteId) => markNoteDeleted(queryClient, noteId),
          toDrafts: true,
        });
        return true;
      });
      if (!done) return false;
      say(NOTES_ANSWERS, "edit.redrafted", {}, { step: () => router.push("/notes/drafts") });
      return true;
    } catch (error) {
      fail(error);
      return false;
    }
  };
}

/** Counts a share of the note as a copied link and puts the link on the clipboard. */
export function useCopyNoteLink(): (note: notes.Note) => Promise<void> {
  const queryClient = useQueryClient();
  return async (note) => {
    const subject = noteSubject(note.id);
    try {
      const answer = await asAccount(() =>
        engagementClient().recordShare({ subject, target: engagement.ShareTarget.LINK_COPY }),
      );
      if (!answer) return;
      void queryClient.invalidateQueries({ queryKey: engagementKeys.subject(subject) });
      void queryClient.invalidateQueries({ queryKey: engagementKeys.shareStats(subject) });
      await copyAndSay(answer.url, "engagement:share.copied");
    } catch (error) {
      toast.error(errorMessage(error, { namespace: "engagement" }));
    }
  };
}

/** Stops (or restarts) the notifications of the conversation a note is in. */
export function useMuteThread(): (note: notes.Note, muted: boolean) => Promise<void> {
  const queryClient = useQueryClient();
  return async (note, muted) => {
    try {
      const done = await asAccount<unknown>(() =>
        muted
          ? muteClient().muteThread({ noteId: note.id })
          : muteClient().unmuteThread({ noteId: note.id }),
      );
      if (!done) return;
    } catch (error) {
      return fail(error);
    }
    patchNote(queryClient, note.id, (current) => withViewer(current, { threadMuted: muted }));
    say(NOTES_ANSWERS, muted ? "mutes.threadMuted" : "mutes.threadUnmuted");
  };
}

/** Keeps someone's renotes out of the viewer's timelines (their own notes still show). */
export function useHideRenotes(): (userId: string) => Promise<void> {
  const queryClient = useQueryClient();
  return async (userId) => {
    try {
      if (!(await asAccount(() => muteClient().hideRenotesFrom({ userId })))) return;
      renotesHidden(queryClient);
      say(NOTES_ANSWERS, "mutes.renotesHidden");
    } catch (error) {
      fail(error);
    }
  };
}

/**
 * Votes in a note's poll (votes are final and private); the poll as the server then shows it
 * replaces the card's. `true` when the vote was taken for the person still here; why it was
 * refused is thrown.
 */
export function useVote(): (
  note: notes.Note,
  poll: notes.Poll,
  choices: number[],
) => Promise<boolean> {
  const queryClient = useQueryClient();
  return async (note, read, choices) => {
    const answer = await asAccount(() => voteInNote(noteClient(), note.id, read, choices));
    if (!answer) return false;
    const { poll, refused } = answer;
    if (poll) patchNote(queryClient, note.id, (current) => ({ ...current, poll }));
    if (refused) throw refused;
    return true;
  };
}

/** Agrees to the posting rules in the version shown. */
export async function agreeToRules(queryClient: QueryClient, version: number): Promise<void> {
  const client = noteClient();
  await client.agreeToNoteRules({ version });
  await queryClient.invalidateQueries({ queryKey: notesKeys.rules });
}

export type NewNote = MessageInitShape<typeof notes.CreateNoteRequestSchema>;
/** What is written, as CreateNote takes it and a draft keeps it (everything but the idempotency key). */
export type NoteContent = Omit<Exclude<NewNote, notes.CreateNoteRequest>, "idempotencyKey">;

/**
 * Posts a note with `client` (the account's, taken when the person tapped
 * "post"). `idempotencyKey` makes a retry after a lost answer safe. A
 * refusal because the rules changed brings the agreement up again.
 */
export async function postNote(
  queryClient: QueryClient,
  client: ReturnType<typeof noteClient>,
  request: NewNote,
): Promise<notes.Note> {
  const before = countsBefore(queryClient, request);
  try {
    const { note } = await client.createNote(request);
    addPostedNote(queryClient, note!, before);
    return note!;
  } catch (error) {
    if (errorReason(error) === "RULES_NOT_ACCEPTED")
      void queryClient.invalidateQueries({ queryKey: notesKeys.rules });
    throw error;
  }
}

/**
 * Keeps what is being written as a server draft (a new one, or `draftId`
 * replaced). `scheduledAt` is the time it goes out by itself: saving
 * without it takes a scheduled draft off its schedule.
 */
export async function saveDraft(
  queryClient: QueryClient,
  client: ReturnType<typeof draftClient>,
  draftId: string,
  content: NoteContent,
  scheduledAt?: notes.Draft["scheduledAt"],
): Promise<void> {
  await client.saveDraft({ draftId, content, scheduledAt });
  void queryClient.invalidateQueries({ queryKey: notesKeys.drafts });
}

/** A draft goes out now (as a note) and leaves the drafts. */
export function usePublishDraft(): (draft: notes.Draft) => Promise<boolean> {
  const queryClient = useQueryClient();
  const next = useNextStep(AFTER.notePosted);
  return async (draft) => {
    const before = countsBefore(queryClient, {
      replyToId: draft.content?.replyToId,
      quoteOfId: draft.content?.quoteOfId,
    });
    let note: notes.Note | undefined;
    try {
      const answer = await asAccount(() => draftClient().publishDraft({ draftId: draft.id }));
      if (!answer) return false;
      note = answer.note;
      if (note) addPostedNote(queryClient, note, before);
    } catch (error) {
      fail(error);
      return false;
    } finally {
      void queryClient.invalidateQueries({ queryKey: notesKeys.drafts });
    }
    say(NOTES_ANSWERS, "toast.posted", {}, { ...(note && next(noteThings(note))) });
    return true;
  };
}

/** Throws a draft away; `false` when the server refused (it said why). */
export function useDeleteDraft(): (draft: notes.Draft) => Promise<boolean> {
  const queryClient = useQueryClient();
  return async (draft) => {
    const client = draftClient();
    try {
      await client.deleteDraft({ draftId: draft.id });
    } catch (error) {
      fail(error);
      return false;
    }
    void queryClient.invalidateQueries({ queryKey: notesKeys.drafts });
    return true;
  };
}
