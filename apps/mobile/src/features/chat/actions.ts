import { useQueryClient } from "@tanstack/react-query";
import { type chat, fromDate } from "@tokuly/api";
import { dropConversation, putAnswer } from "@tokuly/core/chat";
import { CHAT_ANSWERS } from "@tokuly/core/chat/answers";
import { toast } from "#/components/toast";
import { asAccount } from "#/features/session/as-account";
import { errorMessage } from "#/lib/errors";
import { say } from "#/lib/say";
import { conversationClient, markRead, markUnread, respondToRequest } from "./data";

/** How long a mute lasts; `null` = until the person unmutes. */
export type MuteFor = number | null;

/**
 * What a member can do with a conversation as a whole, as the web's
 * `useConversationActions`: their preferences (pin, mute, archive), marking
 * read or unread, hiding, leaving, answering a message request. Each write is the account's that tapped
 * (`asAccount`): what comes back after another account took over is neither
 * stored nor said. A failure is a toast; the promise resolves to whether it worked.
 */
export function useConversationActions() {
  const queryClient = useQueryClient();

  const attempt = async (work: () => Promise<void>, said?: () => void): Promise<boolean> => {
    try {
      const answered = await asAccount(async () => {
        await work();
        return true;
      });
      if (!answered) return false;
      said?.();
      return true;
    } catch (error) {
      toast.error(errorMessage(error, { namespace: "chat" }));
      return false;
    }
  };

  const update = (
    conversation: chat.Conversation,
    change: { pinned?: boolean; muted?: boolean; mutedUntil?: Date; archived?: boolean },
    said: () => void,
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
    }, said);

  return {
    setPinned: (conversation: chat.Conversation, pinned: boolean) =>
      update(conversation, { pinned }, () =>
        say(CHAT_ANSWERS, pinned ? "toast.kept" : "toast.unkept"),
      ),
    mute: (conversation: chat.Conversation, forMs: MuteFor) =>
      update(
        conversation,
        { muted: true, mutedUntil: forMs === null ? undefined : new Date(Date.now() + forMs) },
        () => say(CHAT_ANSWERS, "toast.muted"),
      ),
    unmute: (conversation: chat.Conversation) =>
      update(conversation, { muted: false }, () => say(CHAT_ANSWERS, "toast.unmuted")),
    setArchived: (conversation: chat.Conversation, archived: boolean) =>
      update(conversation, { archived }, () =>
        say(CHAT_ANSWERS, archived ? "toast.archived" : "toast.unarchived"),
      ),
    /** How long what is sent from now on stays (0: for good). */
    setDisappearing: (conversation: chat.Conversation, afterSeconds: number) =>
      attempt(async () => {
        await putAnswer(queryClient, conversation.id, () =>
          conversationClient().setDisappearing({ conversationId: conversation.id, afterSeconds }),
        );
      }),
    /** How an anonymous group is run (`UpdateGroup`). */
    updateGroup: (
      conversation: chat.Conversation,
      change: { onlyManagersPost?: boolean; membersHidden?: boolean; slowModeSeconds?: number },
    ) =>
      attempt(async () => {
        await putAnswer(queryClient, conversation.id, () =>
          conversationClient().updateGroup({ conversationId: conversation.id, ...change }),
        );
      }),
    markRead: (conversation: chat.Conversation) =>
      attempt(() => markRead(queryClient, conversation.id)),
    markUnread: (conversation: chat.Conversation) =>
      attempt(() => markUnread(queryClient, conversation.id)),
    hide: (conversation: chat.Conversation, clearHistory: boolean) =>
      attempt(
        async () => {
          await conversationClient().hideConversation({
            conversationId: conversation.id,
            clearHistory,
          });
          dropConversation(queryClient, conversation.id);
        },
        () => say(CHAT_ANSWERS, clearHistory ? "toast.cleared" : "toast.hidden"),
      ),
    leave: (conversation: chat.Conversation) =>
      attempt(
        async () => {
          await conversationClient().leaveConversation({ conversationId: conversation.id });
          dropConversation(queryClient, conversation.id);
        },
        () => say(CHAT_ANSWERS, "common:people.left"),
      ),
    /** Answers a message request. Declining is silent for the sender and drops the conversation. */
    respond: (conversation: chat.Conversation, accept: boolean) =>
      attempt(
        async () => {
          await respondToRequest(queryClient, conversation.id, accept);
          if (!accept) dropConversation(queryClient, conversation.id);
        },
        () => say(CHAT_ANSWERS, accept ? "toast.requestAccepted" : "toast.requestDeclined"),
      ),
  };
}
