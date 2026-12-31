import { useQuery, useQueryClient } from "@tanstack/react-query";
import { communityQueries } from "@tokuly/core/community";
import { HAND_OVER_TIMEOUT_MS, type MiniAppPlace } from "@tokuly/core/miniapps";
import { placeId, targetOf } from "@tokuly/core/miniapps/target";
import { useNameOf } from "#/components/identity";
import { boardClient } from "#/features/community/api";
import { useSlowMode } from "#/features/community/slow-mode";
import { say } from "#/lib/say";
import { useTranslation } from "#/lib/use-translation";
import { useMe } from "#/stores/session";
import { conversationName, messageClient, NS, useConversation } from "./api";

const LIMIT = { timeoutMs: HAND_OVER_TIMEOUT_MS };

/** Where a card goes: the place the mini app was opened from (`targetOf`), if there was one. */
export function useTarget(place: MiniAppPlace | undefined) {
  const { i18n } = useTranslation(NS);
  const nameOf = useNameOf();
  const me = useMe();
  const threadId = placeId(place, "thread");
  return targetOf(place, {
    queryClient: useQueryClient(),
    say,
    conversation: useConversation(placeId(place, "conversation")),
    nameOf: (one) => conversationName(i18n.language, one, me?.user?.id, nameOf),
    sendMessage: (request) => messageClient().sendMessage(request, LIMIT),
    thread: useQuery({
      ...communityQueries.thread(boardClient, threadId),
      enabled: Boolean(threadId),
    }),
    slowed: useSlowMode.setState,
    createReply: (request) => boardClient().createReply(request, LIMIT),
  });
}

export type Target = NonNullable<ReturnType<typeof useTarget>>;
