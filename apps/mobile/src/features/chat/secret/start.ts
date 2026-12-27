import { useQueryClient } from "@tanstack/react-query";
import { chat, type chat as chatApi } from "@tokuly/api";
import { chatKeys } from "@tokuly/core/chat";
import { router } from "expo-router";
import { toast } from "#/components/toast";
import { asAccount } from "#/features/session/as-account";
import { api } from "#/lib/api";
import { errorMessage } from "#/lib/errors";

export const secretClient = () => api().service(chat.SecretTalkService);

/**
 * Opens the secret talk with a friend: invites them the first time (it starts once they accept),
 * else opens the one the two have.
 */
export function useStartSecretTalk(): (userId: string) => Promise<void> {
  const queryClient = useQueryClient();
  return async (userId) => {
    try {
      const answer = await asAccount(() => secretClient().startSecretTalk({ userId }));
      const conversation = answer?.conversation;
      if (!conversation) return;
      queryClient.setQueryData<chatApi.Conversation>(
        chatKeys.conversation(conversation.id),
        conversation,
        { updatedAt: 0 },
      );
      void queryClient.invalidateQueries({ queryKey: chatKeys.lists });
      router.push({ pathname: "/chat/[id]", params: { id: conversation.id } });
    } catch (error) {
      toast.error(errorMessage(error, { namespace: "chat" }));
    }
  };
}
