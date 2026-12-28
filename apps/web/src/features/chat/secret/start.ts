import { useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import { chat, type chat as chatApi } from "@tokuly/api";
import { toast } from "sonner";
import { api } from "#/lib/api";
import { chatKeys } from "../api";
import { errorMessage } from "../errors";

export const secretClient = () => api().service(chat.SecretTalkService);

/**
 * Opens the secret talk with a friend: invites them the first time (it starts
 * once they accept), else opens the one the two have.
 */
export function useStartSecretTalk(): (userId: string) => Promise<void> {
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  return async (userId) => {
    let conversation: chatApi.Conversation | undefined;
    try {
      conversation = (await secretClient().startSecretTalk({ userId })).conversation;
    } catch (error) {
      toast.error(errorMessage(error));
      return;
    }
    if (!conversation) return;
    queryClient.setQueryData<chatApi.Conversation>(
      chatKeys.conversation(conversation.id),
      conversation,
      {
        updatedAt: 0,
      },
    );
    void queryClient.invalidateQueries({ queryKey: chatKeys.lists });
    void navigate({
      to: "/chat/$conversationId",
      params: { conversationId: conversation.id },
      search: {},
    });
  };
}
