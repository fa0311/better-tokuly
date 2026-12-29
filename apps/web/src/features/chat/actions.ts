import { useQueryClient } from "@tanstack/react-query";
import { conversationActions } from "@tokuly/core/chat";
import { CHAT_ANSWERS } from "@tokuly/core/chat/answers";
import { toast } from "sonner";
import { useGroupCalls } from "#/features/spaces/hangout/data";
import { say } from "#/lib/say";
import { conversationClient } from "./api";
import { errorMessage } from "./errors";

/** What a member can do with a conversation as a whole (`@tokuly/core/chat`); a failure is a toast. */
export const useConversationActions = () =>
  conversationActions({
    queryClient: useQueryClient(),
    client: conversationClient,
    group: useGroupCalls(),
    say: (key) => say(CHAT_ANSWERS, key),
    attempt: async (work, said) => {
      try {
        await work();
        said?.();
        return true;
      } catch (error) {
        toast.error(errorMessage(error));
        return false;
      }
    },
  });
