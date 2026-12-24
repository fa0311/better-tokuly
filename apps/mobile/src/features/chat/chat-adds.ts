import type { chat } from "@tokuly/api";
import { chatAdds } from "@tokuly/core/actions";
import { isAnonymous, isGroup, peerOf } from "@tokuly/core/chat";
import type { SheetAction } from "#/components/action-sheet";
import { useSlotActions } from "#/features/engagement/action-tiles";
import { useFriendsById } from "#/features/map/data";

/**
 * What the composer's 「＋」 offers to make with the people of the conversation, beside what can be
 * sent, as on the web (`chatAdds` of `@tokuly/core/actions`).
 */
export function useChatAdds(
  conversation: chat.Conversation,
  myId: string,
  /** The conversation takes messages from me, and no request is waiting. */
  open: boolean,
): SheetAction[] {
  const peer = peerOf(conversation, myId);
  const friend = useFriendsById()[peer?.id ?? ""];
  const slots = isAnonymous(conversation)
    ? []
    : isGroup(conversation)
      ? chatAdds({ conversationId: conversation.id, open }, "app")
      : friend?.user
        ? chatAdds({ friend: friend.user }, "app")
        : [];
  return useSlotActions(slots, {});
}
