import { useQuery, useQueryClient } from "@tanstack/react-query";
import { communityQueries } from "@tokuly/core/community";
import { HAND_OVER_TIMEOUT_MS, type MiniAppPlace } from "@tokuly/core/miniapps";
import { placeId, targetOf } from "@tokuly/core/miniapps/target";
import { useTitleOf } from "#/features/chat/text";
import { boardClient, useChannels, useCommunity } from "#/features/community/data";
import { useSlowMode } from "#/features/community/slow-mode";
import { asAccount } from "#/features/session/as-account";
import { useMe } from "#/features/session/store";
import { say } from "#/lib/say";
import { messageClient, useShareTarget } from "./api";

const LIMIT = { timeoutMs: HAND_OVER_TIMEOUT_MS };

/** Where a card goes: the place the mini app was opened from (`targetOf`), if there was one. */
export function useTarget(place: MiniAppPlace | undefined) {
  const titleOf = useTitleOf();
  const me = useMe();
  const threadId = placeId(place, "thread");
  const thread = useQuery({
    ...communityQueries.thread(boardClient, threadId),
    enabled: Boolean(threadId),
  });
  // The thread's own field, under this screen, shows the wait of slow mode the card leaves.
  const { communityId = "", channelId } = thread.data ?? {};
  const community = useCommunity(communityId).data ?? undefined;
  const channels = useChannels(communityId, communityId !== "").data;
  return targetOf(place, {
    queryClient: useQueryClient(),
    say,
    conversation: useShareTarget(placeId(place, "conversation")),
    nameOf: (one) => (me?.user ? titleOf(one, me.user.id) : ""),
    sendMessage: (request) => asAccount(() => messageClient().sendMessage(request, LIMIT)),
    thread,
    community,
    channel: channels?.find(({ id }) => id === channelId),
    slowed: useSlowMode.setState,
    createReply: (request) => asAccount(() => boardClient().createReply(request, LIMIT)),
  });
}

export type Target = NonNullable<ReturnType<typeof useTarget>>;
