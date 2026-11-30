import type { QueryClient } from "@tanstack/react-query";
import { chatKeys } from "@tokuly/core/chat";
import { router } from "expo-router";
import { conversationClient } from "#/features/chat/data";
import { showPlanError } from "../actions";

/** Opens (or starts) the direct chat with a friend; false when it could not. */
export async function openChatWith(queryClient: QueryClient, userId: string): Promise<boolean> {
  try {
    const { conversation } = await conversationClient().openDirect({ userId });
    if (!conversation) return false;
    queryClient.setQueryData(chatKeys.conversation(conversation.id), conversation, {
      updatedAt: 0,
    });
    router.push({ pathname: "/chat/[id]", params: { id: conversation.id } });
    return true;
  } catch (error) {
    showPlanError(error);
    return false;
  }
}
