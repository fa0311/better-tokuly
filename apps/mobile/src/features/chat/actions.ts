import { useQueryClient } from "@tanstack/react-query";
import { type chat, fromDate } from "@tokuly/api";
import { dropConversation, putAnswer } from "@tokuly/core/chat";
import { useTranslation } from "react-i18next";
import { toast } from "#/components/toast";
import { asAccount } from "#/features/session/as-account";
import { errorMessage } from "#/lib/errors";
import { conversationClient, markRead, respondToRequest, unreadTotals } from "./data";

/** How long a mute lasts; `null` = until the person unmutes. */
export type MuteFor = number | null;

/**
 * What a member can do with a conversation as a whole, as the web's
 * `useConversationActions`: their preferences (pin, mute, archive), marking
 * read, hiding, leaving, answering a message request. Each write is the account's that tapped
 * (`asAccount`): what comes back after another account took over is neither
 * stored nor said. A failure is a toast; the promise resolves to whether it worked.
 */
export function useConversationActions() {
  const queryClient = useQueryClient();
  const { t } = useTranslation("chat");

  const attempt = async (work: () => Promise<void>, done?: string): Promise<boolean> => {
    try {
      const answered = await asAccount(async () => {
        await work();
        return true;
      });
      if (!answered) return false;
      if (done) toast.success(done);
      return true;
    } catch (error) {
      toast.error(errorMessage(error, { namespace: "chat" }));
      return false;
    }
  };

  const update = (
    conversation: chat.Conversation,
    change: { pinned?: boolean; muted?: boolean; mutedUntil?: Date; archived?: boolean },
    done: string,
  ) =>
    attempt(async () => {
      await putAnswer(queryClient, conversation.id, () =>
        conversationClient().updatePreferences({
          conversationId: conversation.id,
          pinned: change.pinned,
          muted: change.muted,
          mutedUntil: change.mutedUntil ? fromDate(change.mutedUntil) : undefined,
          archived: change.archived,
        }),
      );
      // Muting and archiving move messages in and out of the totals.
      if (change.muted !== undefined || change.archived !== undefined)
        unreadTotals.refresh(queryClient);
    }, done);

  return {
    setPinned: (conversation: chat.Conversation, pinned: boolean) =>
      update(conversation, { pinned }, pinned ? t("toast.pinned") : t("toast.unpinned")),
    mute: (conversation: chat.Conversation, forMs: MuteFor) =>
      update(
        conversation,
        { muted: true, mutedUntil: forMs === null ? undefined : new Date(Date.now() + forMs) },
        t("toast.muted"),
      ),
    unmute: (conversation: chat.Conversation) =>
      update(conversation, { muted: false }, t("toast.unmuted")),
    setArchived: (conversation: chat.Conversation, archived: boolean) =>
      update(conversation, { archived }, archived ? t("toast.archived") : t("toast.unarchived")),
    markRead: (conversation: chat.Conversation) =>
      attempt(() => markRead(queryClient, conversation.id)),
    hide: (conversation: chat.Conversation, clearHistory: boolean) =>
      attempt(
        async () => {
          await conversationClient().hideConversation({
            conversationId: conversation.id,
            clearHistory,
          });
          dropConversation(queryClient, conversation.id);
          unreadTotals.refresh(queryClient);
        },
        clearHistory ? t("toast.cleared") : t("toast.hidden"),
      ),
    leave: (conversation: chat.Conversation) =>
      attempt(async () => {
        await conversationClient().leaveConversation({ conversationId: conversation.id });
        dropConversation(queryClient, conversation.id);
        unreadTotals.refresh(queryClient);
      }, t("toast.left")),
    /** Answers a message request. Declining is silent for the sender and drops the conversation. */
    respond: (conversation: chat.Conversation, accept: boolean) =>
      attempt(
        async () => {
          await respondToRequest(queryClient, conversation.id, accept);
          if (!accept) dropConversation(queryClient, conversation.id);
        },
        accept ? t("toast.requestAccepted") : t("toast.requestDeclined"),
      ),
  };
}
