import type { chat } from "@tokuly/api";
import { chatSentences, chatTimes, groupTitle, isGroup, peerOf } from "@tokuly/core/chat";
import { useCallback } from "react";
import { useNameOf } from "#/components/identity";
import i18n from "#/lib/i18n";
import { useCalled } from "./secret/held";

/** Chat's sentences and times (`@tokuly/core/chat`) in the app's language. */
export const {
  previewText,
  contentText,
  replyText,
  attachmentsText,
  reportedText,
  systemText,
  callText,
  closedText,
  disappearingTimeText,
  slowModeText,
} = chatSentences(i18n);
export const { clock, dayLabel, listTime, dateTime } = chatTimes(i18n);

/** What a conversation is called: the group's name or its members', or the other person. */
export function useTitleOf() {
  const nameOf = useNameOf();
  const called = useCalled();
  return useCallback(
    (conversation: chat.Conversation, myId: string): string =>
      isGroup(conversation)
        ? groupTitle(i18n, called(conversation, myId), myId, (user) => nameOf({ user }))
        : nameOf({ user: peerOf(conversation, myId) }) || i18n.t("common:identity.deleted"),
    [nameOf, called],
  );
}
