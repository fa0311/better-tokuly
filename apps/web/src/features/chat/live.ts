import type { chat } from "@tokuly/api";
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

/** The live call of a conversation, when one is known. */
export function useLiveCall(callId: string | undefined): chat.Call | undefined {
  return useLive((state) => (callId ? state.calls[callId] : undefined));
}
