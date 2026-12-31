import { type QueryClient, useMutation, useQueryClient } from "@tanstack/react-query";
import { Code, ConnectError, type notes } from "@tokuly/api";
import { notesKeys } from "@tokuly/core/notes";
import { stampQueries } from "@tokuly/core/stamps";
import { toast } from "sonner";
import { storeClient } from "#/features/stamps/api";
import { errorMessage } from "#/lib/errors";
import { draftClient, noteClient } from "./api";
import { openCompose } from "./compose-store";

/** What is there no more is left out; any other failure is one of the opening. */
const unlessGone = async <T>(read: Promise<T>): Promise<T | undefined> => {
  try {
    return await read;
  } catch (error) {
    if (error instanceof ConnectError && error.code === Code.NotFound) return undefined;
    throw error;
  }
};

/**
 * Goes on with a draft of the server, in the composer. What it has only the ID of comes first: the
 * note it answers or quotes, and its stamp. (One whose note went away still opens: the server says so
 * when it is posted.)
 */
export function useGoOnWith() {
  const queryClient = useQueryClient();
  const note = async (noteId?: string) =>
    noteId ? (await unlessGone(noteClient().getNote({ noteId })))?.note : undefined;
  const stamp = async (stampId?: string) => {
    if (!stampId) return undefined;
    const found = await unlessGone(
      queryClient.fetchQuery(stampQueries.stamp(storeClient, stampId)),
    );
    return found?.stamp?.usable ? found.stamp.stampRef : undefined;
  };
  return useMutation({
    mutationFn: async (draft: notes.Draft) => {
      const { content } = draft;
      const [replyTo, quote, itsStamp] = await Promise.all([
        note(content?.replyToId),
        note(content?.quoteOfId),
        stamp(content?.stampId),
      ]);
      openCompose({
        draft,
        replyTo,
        quote,
        stamp: itsStamp,
        channelId: content?.channelId || undefined,
      });
    },
    onError: (error) => toast.error(errorMessage(error, { namespace: "notes" })),
  });
}

/** A draft that was posted from the composer leaves the drafts. */
export async function dropPosted(queryClient: QueryClient, draft: notes.Draft): Promise<void> {
  // The note is out: a draft that stays is seen in the list, and deleted there.
  await draftClient()
    .deleteDraft({ draftId: draft.id })
    .catch(() => {});
  void queryClient.invalidateQueries({ queryKey: notesKeys.drafts });
}
