import { chatAdds } from "@tokuly/core/actions";
import { isAnonymous, isGroup, peerOf } from "@tokuly/core/chat";
import type { MenuAction } from "#/components/ui/menu";
import { useSlotMenu } from "#/features/engagement";
import { useFriendsById } from "#/features/map/data";
import { useConversationContext } from "./conversation-context";

/**
 * What the composer's 「＋」 offers to make with the people of the open conversation, beside what can
 * be sent (`chatAdds` of `@tokuly/core/actions`).
 */
export function useChatAdds(): MenuAction[] {
  const { conversation, me, writable, accepted } = useConversationContext();
  const peer = peerOf(conversation, me.id);
  const friend = useFriendsById()[peer?.id ?? ""];
  const slots = isAnonymous(conversation)
    ? []
    : isGroup(conversation)
      ? chatAdds({ conversationId: conversation.id, open: writable && accepted }, "web")
      : friend?.user
        ? chatAdds({ friend: friend.user }, "web")
        : [];
  return useSlotMenu(slots, {});
}
