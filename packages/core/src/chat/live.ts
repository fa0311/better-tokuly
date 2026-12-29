import { chat } from "@tokuly/api";
import { type CursorOf, type Cursors, withCursor } from "./reads";

/**
 * What the realtime connection says about conversations that no query holds:
 * who is typing, who is here, how far everyone has read, which conversations
 * are being read on screen, the open POV request and the calls in progress.
 * The state and every change to it are here; each app keeps it in a store of
 * its own (`liveActions` with the store's `set`) and draws from that.
 */

/** A typing indicator that was not refreshed for this long is dropped. */
const TYPING_TTL_MS = 6_000;

export interface LiveState {
  /** conversation → user → when their typing indicator runs out. */
  typing: Record<string, Record<string, number>>;
  /** conversation → who has it open right now. */
  present: Record<string, string[]>;
  /** conversation → user → how far they have read (`seq`). */
  cursors: Record<string, Cursors>;
  /** conversation → the POV request waiting for an answer. */
  openPov: Record<string, chat.PovRequest | undefined>;
  /** Calls that are ringing or running, by ID. */
  calls: Record<string, chat.Call>;
  /** Who has the app open, as far as presence events told. */
  online: Record<string, boolean>;
  /**
   * The conversations on screen whose new messages are being read as they
   * arrive, once per screen showing one (two screens may show the same).
   */
  readingIds: string[];
  /** When each piece of per-conversation state was true, so an answer that was under way cannot undo a newer event. */
  asOf: Record<string, number>;
  /** Calls known to be over: nothing may bring one back. */
  endedCalls: Record<string, true>;
}

export const EMPTY_LIVE: LiveState = {
  typing: {},
  present: {},
  cursors: {},
  openPov: {},
  calls: {},
  online: {},
  readingIds: [],
  asOf: {},
  endedCalls: {},
};

/** Every change to the live state, over the `set` of the store that holds it. */
export function liveActions(set: (change: (state: LiveState) => Partial<LiveState>) => void) {
  return {
    setTyping: (conversationId: string, userId: string, typing: boolean) =>
      set((state) => {
        const { [userId]: _gone, ...others } = state.typing[conversationId] ?? {};
        return {
          typing: {
            ...state.typing,
            [conversationId]: typing ? { ...others, [userId]: Date.now() + TYPING_TTL_MS } : others,
          },
        };
      }),
    /** `asOf`: when this was true (when the request that brought it was sent); events are true now. */
    setPresent: (conversationId: string, userIds: string[], asOf = Date.now()) =>
      set((state) => {
        const key = `present:${conversationId}`;
        if ((state.asOf[key] ?? 0) > asOf) return state;
        return {
          present: { ...state.present, [conversationId]: userIds },
          asOf: { ...state.asOf, [key]: asOf },
        };
      }),
    /** Cursors only move forward: an answer that was under way never takes back a newer event. */
    setCursors: (conversationId: string, cursors: CursorOf[]) =>
      set((state) => ({
        cursors: {
          ...state.cursors,
          [conversationId]: cursors.reduce<Cursors>(
            withCursor,
            state.cursors[conversationId] ?? {},
          ),
        },
      })),
    /** The conversation's POV request as of `asOf` (as `setPresent`): one no longer open clears it. */
    setOpenPov: (conversationId: string, request: chat.PovRequest | undefined, asOf = Date.now()) =>
      set((state) => {
        const key = `pov:${conversationId}`;
        if ((state.asOf[key] ?? 0) > asOf) return state;
        return {
          openPov: {
            ...state.openPov,
            [conversationId]: request?.state === chat.PovState.OPEN ? request : undefined,
          },
          asOf: { ...state.asOf, [key]: asOf },
        };
      }),
    setCall: (call: chat.Call) =>
      set((state) => {
        if (call.state === chat.CallState.ENDED) {
          const { [call.id]: _ended, ...calls } = state.calls;
          return { calls, endedCalls: { ...state.endedCalls, [call.id]: true } };
        }
        if (state.endedCalls[call.id]) return state;
        return { calls: { ...state.calls, [call.id]: call } };
      }),
    setOnline: (userId: string, online: boolean) =>
      set((state) =>
        state.online[userId] === online ? state : { online: { ...state.online, [userId]: online } },
      ),
    /** A screen starts reading a conversation as its messages arrive. */
    startReading: (conversationId: string) =>
      set((state) => ({ readingIds: [...state.readingIds, conversationId] })),
    /** That screen stops (another may still read the same conversation). */
    stopReading: (conversationId: string) =>
      set((state) => {
        const index = state.readingIds.indexOf(conversationId);
        return index < 0
          ? state
          : { readingIds: state.readingIds.filter((_id, at) => at !== index) };
      }),
    reset: () => set(() => EMPTY_LIVE),
  };
}

export type LiveActions = ReturnType<typeof liveActions>;

/** What a realtime chat event says that no query holds. */
export function noteLive(live: LiveActions, event: chat.ChatEvent["event"]): void {
  switch (event.case) {
    case "messageCreated": {
      const message = event.value.message;
      if (message?.kind === chat.MessageKind.POV_REQUEST)
        live.setOpenPov(message.conversationId, message.povRequest);
      break;
    }
    case "messageUpdated": {
      const message = event.value.message;
      if (event.value.reason === chat.MessageUpdateReason.POV && message?.povRequest)
        live.setOpenPov(message.conversationId, message.povRequest);
      break;
    }
    case "readReceipt":
      // Without a reader it is a count (an anonymous group), which the messages hold.
      if (event.value.userId) live.setCursors(event.value.conversationId, [event.value]);
      break;
    case "typing":
      live.setTyping(event.value.conversationId, event.value.userId, event.value.typing);
      break;
    case "presence":
      live.setPresent(event.value.conversationId, event.value.presentUserIds);
      break;
    case "call":
      if (event.value.call) live.setCall(event.value.call);
      break;
    default:
      break;
  }
}

/** What reading a conversation told beyond the conversation itself; `askedAt`: when it was asked for. */
export function noteDetails(
  live: LiveActions,
  response: chat.GetConversationResponse,
  askedAt: number,
): void {
  const id = response.conversation?.id;
  if (!id) return;
  live.setCursors(id, response.readCursors);
  // The answer describes the moment it was asked for: events that arrived since then are newer.
  live.setPresent(id, response.presentUserIds, askedAt);
  live.setOpenPov(id, response.openPovRequest, askedAt);
  if (response.activeCall) live.setCall(response.activeCall);
}

const NOBODY: string[] = [];

/** Who else is typing at `nowMs`, and when the first of them runs out (0 when nobody is). */
export function typingNow(
  entries: Record<string, number> | undefined,
  myId: string,
  nowMs: number,
): { userIds: string[]; until: number } {
  const live = Object.entries(entries ?? {}).filter(
    ([userId, until]) => userId !== myId && until > nowMs,
  );
  if (live.length === 0) return { userIds: NOBODY, until: 0 };
  return {
    userIds: live.map(([userId]) => userId),
    until: Math.min(...live.map(([, until]) => until)),
  };
}

/** In how many milliseconds an indicator that lasts `until` is gone: just past it, never at once. */
export const typingEndsIn = (until: number, nowMs: number): number =>
  Math.max(50, until - nowMs + 20);

/** Everybody but the viewer; the same empty list when that is nobody. */
export function othersOf(userIds: string[] | undefined, myId: string): string[] {
  const others = (userIds ?? NOBODY).filter((userId) => userId !== myId);
  return others.length > 0 ? others : NOBODY;
}
