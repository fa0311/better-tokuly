import { useQueryClient } from "@tanstack/react-query";
import type { chat } from "@tokuly/api";
import { chatKeys } from "@tokuly/core/chat";
import { useState } from "react";
import { toast } from "#/components/toast";
import { asAccount } from "#/features/session/as-account";
import { errorMessage } from "#/lib/errors";
import { conversationClient } from "./data";

/**
 * Opens (creating it when the two never talked) the direct conversation with a person, in one
 * tap: `go` gets its ID once it is in the cache (enough to draw the screen at once; marked old, so
 * that opening it still asks for the rest). A refusal (their privacy settings, a block) is said in
 * a toast. `opening` while it is on its way.
 */
export function useOpenDirect(go: (conversationId: string) => void) {
  const queryClient = useQueryClient();
  const [opening, setOpening] = useState(false);
  const open = async (userId: string) => {
    setOpening(true);
    try {
      const answer = await asAccount(() => conversationClient().openDirect({ userId }));
      if (!answer?.conversation) return;
      const { conversation } = answer;
      queryClient.setQueryData<chat.Conversation>(
        chatKeys.conversation(conversation.id),
        conversation,
        { updatedAt: 0 },
      );
      go(conversation.id);
    } catch (error) {
      toast.error(errorMessage(error, { namespace: "chat" }));
    } finally {
      setOpening(false);
    }
  };
  return { open: (userId: string) => void open(userId), opening };
}
