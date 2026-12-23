import { chat } from "@tokuly/api";
import { useEffect, useState } from "react";
import { create } from "zustand";
import { useFriends } from "#/features/friends/data";

/** An indicator that was not refreshed for this long is dropped. */
const TYPING_TTL_MS = 6_000;

interface LiveStore {
  /** conversation → user → when their typing indicator runs out. */
  typing: Record<string, Record<string, number>>;
  /** conversation → user → how far they have read (`seq`). */
  cursors: Record<string, Record<string, bigint>>;
  /** conversation → who has it open right now. */
  present: Record<string, string[]>;
  /** conversation → the moment its `present` describes. */
  presentAsOf: Record<string, number>;
  /** Who has the app open, as far as presence events said. */
  online: Record<string, boolean>;
  /** The conversation on screen whose new messages are being read as they arrive. */
  readingId: string | null;
  /** Calls that are ringing or running, by ID. */
  calls: Record<string, chat.Call>;
  /** Calls known to be over: an answer that was on its way never brings one back. */
  endedCalls: Record<string, true>;
  /** conversation → its POV request still waiting for an answer. */
  openPov: Record<string, chat.PovRequest | undefined>;
  /** conversation → the moment its `openPov` describes. */
  povAsOf: Record<string, number>;
  setTyping(conversationId: string, userId: string, typing: boolean): void;
  /** Cursors only move forward: an answer that was on its way never takes back a newer event. */
  moveCursor(conversationId: string, userId: string, readSeq: bigint): void;
  /** Who has it open as of `asOf` (as `setOpenPov`): an older moment never undoes a newer. */
  setPresent(conversationId: string, userIds: string[], asOf?: number): void;
  setOnline(userId: string, online: boolean): void;
  setReading(conversationId: string | null): void;
  setCall(call: chat.Call): void;
  /**
   * The conversation's POV request as of `asOf` (now, for an event; when it was asked for, for
   * an answer): one that is no longer open clears it, and an older moment never undoes a newer.
   */
  setOpenPov(conversationId: string, request: chat.PovRequest | undefined, asOf?: number): void;
  reset(): void;
}

/**
 * What the realtime connection says about conversations that no query
 * holds: who is typing, who is there, how far everyone has read, which one is being read,
 * the calls ringing or running, the POV request waiting for an answer.
 */
export const useLive = create<LiveStore>((set) => ({
  typing: {},
  cursors: {},
  present: {},
  presentAsOf: {},
  online: {},
  readingId: null,
  calls: {},
  endedCalls: {},
  openPov: {},
  povAsOf: {},
  setTyping: (conversationId, userId, typing) =>
    set((state) => {
      const { [userId]: _gone, ...others } = state.typing[conversationId] ?? {};
      return {
        typing: {
          ...state.typing,
          [conversationId]: typing ? { ...others, [userId]: Date.now() + TYPING_TTL_MS } : others,
        },
      };
    }),
  moveCursor: (conversationId, userId, readSeq) =>
    set((state) => {
      const held = state.cursors[conversationId] ?? {};
      if ((held[userId] ?? -1n) >= readSeq) return state;
      return { cursors: { ...state.cursors, [conversationId]: { ...held, [userId]: readSeq } } };
    }),
  setPresent: (conversationId, userIds, asOf = Date.now()) =>
    set((state) =>
      (state.presentAsOf[conversationId] ?? 0) > asOf
        ? state
        : {
            present: { ...state.present, [conversationId]: userIds },
            presentAsOf: { ...state.presentAsOf, [conversationId]: asOf },
          },
    ),
  setOnline: (userId, online) =>
    set((state) =>
      state.online[userId] === online ? state : { online: { ...state.online, [userId]: online } },
    ),
  setReading: (readingId) => set({ readingId }),
  setCall: (call) =>
    set((state) => {
      if (call.state === chat.CallState.ENDED) {
        const { [call.id]: _ended, ...calls } = state.calls;
        return { calls, endedCalls: { ...state.endedCalls, [call.id]: true } };
      }
      if (state.endedCalls[call.id]) return state;
      return { calls: { ...state.calls, [call.id]: call } };
    }),
  setOpenPov: (conversationId, request, asOf = Date.now()) =>
    set((state) => {
      if ((state.povAsOf[conversationId] ?? 0) > asOf) return state;
      return {
        openPov: {
          ...state.openPov,
          [conversationId]: request?.state === chat.PovState.OPEN ? request : undefined,
        },
        povAsOf: { ...state.povAsOf, [conversationId]: asOf },
      };
    }),
  reset: () =>
    set({
      typing: {},
      cursors: {},
      present: {},
      presentAsOf: {},
      online: {},
      readingId: null,
      calls: {},
      endedCalls: {},
      openPov: {},
      povAsOf: {},
    }),
}));

const NOBODY: string[] = [];

/** Who else is typing in a conversation right now. Indicators run out by themselves. */
export function useTyping(conversationId: string, myId: string): string[] {
  const entries = useLive((state) => state.typing[conversationId]);
  const [, tick] = useState(0);
  const now = Date.now();
  const live = entries
    ? Object.entries(entries).filter(([userId, until]) => userId !== myId && until > now)
    : [];
  const soonest = live.length > 0 ? Math.min(...live.map(([, until]) => until)) : 0;
  useEffect(() => {
    if (!soonest) return;
    const timer = setTimeout(() => tick((n) => n + 1), Math.max(50, soonest - Date.now() + 20));
    return () => clearTimeout(timer);
  }, [soonest]);
  return live.length > 0 ? live.map(([userId]) => userId) : NOBODY;
}

/** Who else has a conversation open right now. */
export function usePresent(conversationId: string, myId: string): string[] {
  const present = useLive((state) => state.present[conversationId]);
  const others = present?.filter((userId) => userId !== myId) ?? NOBODY;
  return others.length > 0 ? others : NOBODY;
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
