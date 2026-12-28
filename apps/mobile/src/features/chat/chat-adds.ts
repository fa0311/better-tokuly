import type { chat } from "@tokuly/api";
import { chatAdds } from "@tokuly/core/actions";
import { isAnonymous, isGroup, peerOf } from "@tokuly/core/chat";
import type { ComposerAdd } from "#/components/message";
import { ACTION_ICONS } from "#/features/engagement/action-icons";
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
): ComposerAdd[] {
  const peer = peerOf(conversation, myId);
  const friend = useFriendsById()[peer?.id ?? ""];
  const slots = isAnonymous(conversation)
    ? []
    : isGroup(conversation)
      ? chatAdds({ conversationId: conversation.id, open }, "app")
      : friend?.user
        ? chatAdds({ friend: friend.user }, "app")
        : [];
  const actions = useSlotActions(slots, {});
  return slots.flatMap(({ id, icon }) => {
    const action = actions.find(({ key }) => key === id);
    return action ? [{ ...action, icon: ACTION_ICONS[icon] }] : [];
  });
}
