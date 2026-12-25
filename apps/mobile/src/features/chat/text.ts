import type { chat } from "@tokuly/api";
import { chatSentences, chatTimes, isGroup, peerOf } from "@tokuly/core/chat";
import { nameOf } from "#/components/identity";
import i18n from "#/lib/i18n";

/** Chat's sentences and times (`@tokuly/core/chat`) in the app's language. */
export const {
  previewText,
  contentText,
  replyText,
  systemText,
  callText,
  closedText,
  disappearingTimeText,
  slowModeText,
} = chatSentences(i18n);
export const { clock, dayLabel, listTime, dateTime } = chatTimes(i18n);

/** What a conversation is called: the group's name, or the other person. */
export function titleOf(conversation: chat.Conversation, myId: string): string {
  if (isGroup(conversation)) return conversation.name || i18n.t("chat:group.unnamed");
  return nameOf({ user: peerOf(conversation, myId) }) || i18n.t("common:identity.deleted");
}
