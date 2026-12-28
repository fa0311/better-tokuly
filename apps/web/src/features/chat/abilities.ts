import type { chat } from "@tokuly/api";
import { abilitiesOf, isOpen, type MessageAbilities } from "@tokuly/core/chat";
import { useConversationContext } from "./conversation-context";

/** What the viewer may do with a message right now. */
export function useAbilities(message: chat.Message): MessageAbilities {
  const context = useConversationContext();
  return abilitiesOf(message, {
    myId: context.me.id,
    role: context.conversation.viewer?.role,
    writable: context.writable,
    open: isOpen(context.conversation),
    accepted: context.accepted,
    editWindowSeconds: context.capabilities.editWindowSeconds,
  });
}
