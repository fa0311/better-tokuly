import { type QueryClient, useQueryClient } from "@tanstack/react-query";
import type { chat } from "@tokuly/api";
import { toast } from "sonner";
import { chatKeys, conversationClient } from "./api";
import { errorMessage } from "./errors";
import { send } from "./outbox";
import { resolveUserId } from "./people";

/** The direct conversation with a person, made when the two never talked. */
async function openDirect(
  queryClient: QueryClient,
  userId: string,
): Promise<chat.Conversation | undefined> {
  const { conversation } = await conversationClient().openDirect({ userId });
  if (!conversation) return undefined;
  // Enough to draw the screen at once; marked old so that opening it still asks for the extras.
  queryClient.setQueryData<chat.Conversation>(
    chatKeys.conversation(conversation.id),
    conversation,
    {
      updatedAt: 0,
    },
  );
  return conversation;
}

/** Sends a person a message from outside their conversation, which it goes to at once. */
export async function sendDirect(
  queryClient: QueryClient,
  userId: string,
  text: string,
): Promise<void> {
  const conversation = await openDirect(queryClient, userId);
  if (conversation) send(queryClient, conversation.id, { text });
}

/**
 * Opens (creating it when the two never talked) the direct conversation with
 * a person, given their handle or user ID. Resolves to the conversation, or
 * to `undefined` after telling the viewer why it cannot be opened (unknown
 * person, their privacy settings, a block).
 */
export function useOpenDirect(): (
  handleOrUserId: string,
) => Promise<chat.Conversation | undefined> {
  const queryClient = useQueryClient();
  return async (handleOrUserId) => {
    try {
      return await openDirect(queryClient, await resolveUserId(handleOrUserId));
    } catch (error) {
      toast.error(errorMessage(error));
      return undefined;
    }
  };
}
