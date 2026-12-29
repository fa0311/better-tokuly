import { useQueryClient } from "@tanstack/react-query";
import { conversationActions } from "@tokuly/core/chat";
import { CHAT_ANSWERS } from "@tokuly/core/chat/answers";
import { toast } from "#/components/toast";
import { asAccount } from "#/features/session/as-account";
import { useGroupCalls } from "#/features/spaces/data";
import { errorMessage } from "#/lib/errors";
import { say } from "#/lib/say";
import { conversationClient } from "./data";

/**
 * What a member can do with a conversation as a whole (`@tokuly/core/chat`). Each write is the
 * account's that tapped (`asAccount`): what comes back after another account took over is neither
 * stored nor said. A failure is a toast.
 */
export const useConversationActions = () =>
  conversationActions({
    queryClient: useQueryClient(),
    client: conversationClient,
    group: useGroupCalls(),
    say: (key) => say(CHAT_ANSWERS, key),
    attempt: async (work, said) => {
      try {
        const worked = await asAccount(() => work().then(() => true));
        if (worked) said?.();
        return worked ?? false;
      } catch (error) {
        toast.error(errorMessage(error, { namespace: "chat" }));
        return false;
      }
    },
  });
