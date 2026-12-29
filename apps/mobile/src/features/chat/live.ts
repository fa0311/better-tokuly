import {
  EMPTY_LIVE,
  type LiveActions,
  type LiveState,
  liveActions,
  othersOf,
  typingEndsIn,
  typingNow,
} from "@tokuly/core/chat";
import { useEffect, useMemo, useState } from "react";
import { create } from "zustand";
import { useFriends } from "#/features/friends/data";

/** The live state of the conversations (`@tokuly/core/chat`, `LiveState`), for the screens that draw it. */
export const useLive = create<LiveState & LiveActions>((set) => ({
  ...EMPTY_LIVE,
  ...liveActions(set),
}));

/** Who else is typing in a conversation right now. Indicators run out by themselves. */
export function useTyping(conversationId: string, myId: string): string[] {
  const entries = useLive((state) => state.typing[conversationId]);
  const [, tick] = useState(0);
  const { userIds, until } = typingNow(entries, myId, Date.now());
  useEffect(() => {
    if (!until) return;
    const timer = setTimeout(() => tick((n) => n + 1), typingEndsIn(until, Date.now()));
    return () => clearTimeout(timer);
  }, [until]);
  return userIds;
}

/** Who else has a conversation open right now. */
export function usePresent(conversationId: string, myId: string): string[] {
  const present = useLive((state) => state.present[conversationId]);
  return useMemo(() => othersOf(present, myId), [present, myId]);
}

/** Whether a person has the app open: the latest presence event, else what the friend list said. */
export function usePersonOnline(userId: string | undefined): boolean {
  const live = useLive((state) => (userId ? state.online[userId] : undefined));
  const friends = useFriends("");
  if (!userId) return false;
  return (
    live ?? friends.data?.friends.find((friend) => friend.user?.id === userId)?.online ?? false
  );
}
