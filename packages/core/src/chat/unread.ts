import type { QueryClient } from "@tanstack/query-core";
import { chat, toMillis } from "@tokuly/api";
import { type ClientSource, journal, pushAfter, pushTo, reread } from "../query";
import { chatKeys } from "./keys";
import { isListed } from "./model";

/**
 * What is unread, in one place: for every conversation the server's last word
 * on it (`ReadState`) and the messages events brought since. The list rows, the
 * tabs of the list and the badge are all worked out from this
 * (`unreadIn`, `unreadTotals`), so they cannot disagree.
 *
 * Nothing here depends on the order in which answers and events arrive:
 *
 * - Of two states of a conversation the one with the higher `version` is the
 *   newer, whenever it arrives.
 * - A message counts on top of a state only when its `seq` is past the
 *   state's `lastSeq`: a state that was made after the message has it counted.
 * - A message in a conversation that is on screen being read is not unread,
 *   whether an event or an answer told of it first. Who asks says which
 *   conversations those are; nothing about it is stored.
 */

/** The server's `ReadState`, as it is held (and kept on the device). */
export interface ReadState {
  version: bigint;
  lastSeq: bigint;
  readSeq: bigint;
  unreadCount: number;
  mentionCount: number;
  markedUnread: boolean;
  requestState: chat.RequestState;
  archived: boolean;
  muted: boolean;
  /** When the mute ends by itself; `null` when it does not. */
  mutedUntilMs: number | null;
  /** In none of the lists. */
  hidden: boolean;
}

/** A message an event told of: someone else's that counts, or the viewer's own (which reads everything before it). */
interface Arrival {
  seq: bigint;
  mine: boolean;
  mention: boolean;
}

interface Held {
  state: ReadState;
  /** Messages past `state.lastSeq`, by `seq`. */
  arrivals: Arrival[];
}

/** By conversation. One that is not in it has nothing unread. */
export type Unread = Record<string, Held>;

/** A conversation's read state right now. */
export interface UnreadIn {
  readSeq: bigint;
  /** Messages others sent after it. */
  count: number;
  /** Those that mention the viewer. */
  mentions: number;
  /** Marked as unread by the viewer. */
  marked: boolean;
}

/** The totals: the badge, and the counts of the three lists. */
export interface UnreadTotals {
  /** Unread messages of the inbox, muted conversations left out. */
  badge: number;
  unreadConversations: number;
  pendingRequests: number;
  archivedUnread: number;
}

export const NO_UNREAD: UnreadTotals = {
  badge: 0,
  unreadConversations: 0,
  pendingRequests: 0,
  archivedUnread: 0,
};

const mutedUntilMs = (state: Pick<chat.ReadState, "mutedUntil">) =>
  state.mutedUntil ? toMillis(state.mutedUntil) : null;

function stateOf(state: chat.ReadState): ReadState {
  return {
    version: state.version,
    lastSeq: state.lastSeq,
    readSeq: state.readSeq,
    unreadCount: state.unreadCount,
    mentionCount: state.unreadMentionCount,
    markedUnread: state.markedUnread,
    requestState: state.requestState,
    archived: state.archived,
    muted: state.muted,
    mutedUntilMs: mutedUntilMs(state),
    hidden: state.hidden,
  };
}

/** The read state a conversation carries, when it was sent for this viewer. */
function stateIn(conversation: chat.Conversation): ReadState | undefined {
  const viewer = conversation.viewer;
  return (
    viewer && {
      version: viewer.version,
      lastSeq: conversation.lastSeq,
      readSeq: viewer.readSeq,
      unreadCount: viewer.unreadCount,
      mentionCount: viewer.unreadMentionCount,
      markedUnread: viewer.markedUnread,
      requestState: viewer.requestState,
      archived: viewer.archived,
      muted: viewer.muted,
      mutedUntilMs: mutedUntilMs(viewer),
      hidden: viewer.hidden || !isListed(conversation),
    }
  );
}

const nothingUnread = (state: ReadState): ReadState => ({
  ...state,
  unreadCount: 0,
  mentionCount: 0,
  markedUnread: false,
});

/** `unread` with the state the server sent, unless what is held is as new. */
function withState(unread: Unread, id: string, state: ReadState): Unread {
  const held = unread[id];
  if (held) {
    const { version, lastSeq } = held.state;
    // A notice moves `lastSeq` alone, and changes nothing in the member's own state.
    if (version > state.version || (version === state.version && lastSeq >= state.lastSeq))
      return unread;
  }
  const arrivals = held?.arrivals.filter((arrival) => arrival.seq > state.lastSeq) ?? [];
  return { ...unread, [id]: { state, arrivals } };
}

function withArrival(unread: Unread, id: string, arrival: Arrival, known: ReadState): Unread {
  // Not held: nothing was unread there when the server was last asked.
  const held = unread[id] ?? { state: nothingUnread(known), arrivals: [] };
  if (arrival.seq <= held.state.lastSeq) return unread;
  if (held.arrivals.some((other) => other.seq === arrival.seq)) return unread;
  const arrivals = [...held.arrivals, arrival].sort((a, b) => (a.seq < b.seq ? -1 : 1));
  return { ...unread, [id]: { ...held, arrivals } };
}

/** What a held conversation comes to: the server's state and what arrived since. */
function now({ state, arrivals }: Held): ReadState {
  if (arrivals.length === 0) return state;
  const own = arrivals.findLast((arrival) => arrival.mine);
  const since = own ? arrivals.filter((arrival) => arrival.seq > own.seq) : arrivals;
  // The viewer's own message reads everything before it, and answers a request.
  const base = own
    ? { ...nothingUnread(state), readSeq: own.seq, requestState: chat.RequestState.ACCEPTED }
    : state;
  return {
    ...base,
    unreadCount: base.unreadCount + since.length,
    mentionCount: base.mentionCount + since.filter((arrival) => arrival.mention).length,
    hidden: false,
  };
}

const isMutedNow = (state: ReadState, nowMs: number) =>
  state.muted && (state.mutedUntilMs === null || state.mutedUntilMs > nowMs);

/**
 * The read state of one conversation, `undefined` when none is held (nothing
 * is unread there). `reading`: it is on screen and what arrives is read as it
 * comes, so its messages are not unread; the viewer's own mark stands.
 */
export function unreadIn(
  unread: Unread | undefined,
  conversationId: string,
  reading = false,
): UnreadIn | undefined {
  const held = unread?.[conversationId];
  if (!held) return undefined;
  const state = now(held);
  return {
    readSeq: state.readSeq,
    count: reading ? 0 : state.unreadCount,
    mentions: reading ? 0 : state.mentionCount,
    marked: state.markedUnread,
  };
}

/**
 * `unreadIn` for a conversation the client holds. Until the read states are
 * loaded, what the conversation was sent with is all there is to go by.
 */
export function unreadOf(
  unread: Unread | undefined,
  conversation: chat.Conversation | null | undefined,
  reading = false,
): UnreadIn {
  const viewer = conversation?.viewer;
  const known = conversation && unreadIn(unread, conversation.id, reading);
  if (known) return known;
  const count = unread || reading ? 0 : (viewer?.unreadCount ?? 0);
  return {
    readSeq: viewer?.readSeq ?? 0n,
    count,
    mentions: count > 0 ? (viewer?.unreadMentionCount ?? 0) : 0,
    marked: !unread && (viewer?.markedUnread ?? false),
  };
}

/** Whether a conversation is shown as unread: something new, or the viewer's own mark. */
export const isUnread = (unread: UnreadIn): boolean => unread.count > 0 || unread.marked;

/**
 * The totals, the conversations being read on screen (`readingIds`) left out.
 * A mark with nothing new behind it counts as one message. The server adds
 * them up the same way (`totals` in the chat crate).
 */
export function unreadTotals(
  unread: Unread | undefined,
  readingIds: readonly string[],
  nowMs = Date.now(),
): UnreadTotals {
  const totals = { ...NO_UNREAD };
  for (const [id, held] of Object.entries(unread ?? {})) {
    const state = now(held);
    if (state.hidden) continue;
    if (state.requestState === chat.RequestState.PENDING) {
      totals.pendingRequests += 1;
      continue;
    }
    if (state.requestState !== chat.RequestState.ACCEPTED) continue;
    const count = Math.max(
      readingIds.includes(id) ? 0 : state.unreadCount,
      state.markedUnread ? 1 : 0,
    );
    if (state.archived) totals.archivedUnread += count;
    else {
      if (count > 0) totals.unreadConversations += 1;
      if (!isMutedNow(state, nowMs)) totals.badge += count;
    }
  }
  return totals;
}

/** A read state that arrived by itself: an event, a conversation pushed for this viewer. */
export function pushReadState(queryClient: QueryClient, state: chat.ReadState): void {
  pushTo<Unread>(queryClient, chatKeys.unread, (unread) =>
    withState(unread, state.conversationId, stateOf(state)),
  );
}

/** The read states conversations carry. */
const withConversations = (conversations: readonly chat.Conversation[]) => (unread: Unread) =>
  conversations.reduce((held, conversation) => {
    const state = stateIn(conversation);
    return state ? withState(held, conversation.id, state) : held;
  }, unread);

export function pushConversationState(
  queryClient: QueryClient,
  conversation: chat.Conversation,
): void {
  pushTo<Unread>(queryClient, chatKeys.unread, withConversations([conversation]));
}

/**
 * A new message an event told of, in a conversation the client holds as
 * `conversation`: someone else's that counts, or one of the viewer's own.
 */
export function pushArrival(
  queryClient: QueryClient,
  conversation: chat.Conversation,
  arrival: Arrival,
): void {
  const known = stateIn(conversation);
  if (!known) return;
  pushTo<Unread>(queryClient, chatKeys.unread, (unread) =>
    withArrival(unread, conversation.id, arrival, known),
  );
}

/**
 * A message was unsent: it is not unread any more. One a state has counted
 * already is the server's to take out, so that is read again.
 */
export function pushUnsent(queryClient: QueryClient, message: chat.Message): void {
  const id = message.conversationId;
  const held = queryClient.getQueryData<Unread>(chatKeys.unread)?.[id];
  pushTo<Unread>(queryClient, chatKeys.unread, (unread) => {
    const there = unread[id];
    if (!there?.arrivals.some((arrival) => arrival.seq === message.seq && !arrival.mine))
      return unread;
    const arrivals = there.arrivals.filter((arrival) => arrival.seq !== message.seq);
    return { ...unread, [id]: { ...there, arrivals } };
  });
  if (held && message.seq > held.state.readSeq && message.seq <= held.state.lastSeq)
    rereadUnread(queryClient);
}

/**
 * A conversation left the viewer's lists. Its state stays held, as in none of
 * them: an answer made before cannot bring its messages back.
 */
export function pushGone(queryClient: QueryClient, conversationId: string): void {
  pushTo<Unread>(queryClient, chatKeys.unread, (unread) => {
    const held = unread[conversationId];
    if (!held) return unread;
    const state = { ...nothingUnread(now(held)), hidden: true };
    return { ...unread, [conversationId]: { state, arrivals: [] } };
  });
  // It may have changed on the server after what was held, and be on its way here in an older answer.
  rereadUnread(queryClient);
}

export function rereadUnread(queryClient: QueryClient): void {
  void reread(queryClient, [chatKeys.unread]);
}

/** Runs a request whose answer carries conversations or a read state, and stores those, then what was pushed since. */
export async function noting<Answer>(
  queryClient: QueryClient,
  request: () => Promise<Answer>,
  carried: (answer: Answer) => {
    conversations?: readonly chat.Conversation[];
    state?: chat.ReadState;
  },
): Promise<Answer> {
  let answer: Answer | undefined;
  await pushAfter<Unread>(queryClient, chatKeys.unread, async () => {
    answer = await request();
    const { conversations = [], state } = carried(answer);
    if (conversations.length === 0 && !state) return undefined;
    return (unread) => {
      const next = withConversations(conversations)(unread);
      return state ? withState(next, state.conversationId, stateOf(state)) : next;
    };
  });
  return answer as Answer;
}

/** Marks a conversation read up to `messageId`, everything when empty; the viewer's own unread mark goes with it. */
export async function markRead(
  queryClient: QueryClient,
  client: ClientSource<typeof chat.ConversationService>,
  conversationId: string,
  messageId = "",
): Promise<void> {
  await noting(
    queryClient,
    () => client().markRead({ conversationId, messageId }),
    ({ state }) => ({ state }),
  );
}

/** Puts the viewer's own unread mark on a conversation, or takes it back. */
export async function setMarkedUnread(
  queryClient: QueryClient,
  client: ClientSource<typeof chat.ConversationService>,
  conversationId: string,
  markedUnread: boolean,
): Promise<void> {
  await noting(
    queryClient,
    () => client().setMarkedUnread({ conversationId, markedUnread }),
    ({ state }) => ({ state }),
  );
}

/**
 * The conversation was opened: the viewer's own unread mark has done its
 * work. Called when it comes on screen, not while it is there, so that a mark
 * put on an open conversation stays until it is opened the next time.
 */
export function opened(
  queryClient: QueryClient,
  client: ClientSource<typeof chat.ConversationService>,
  conversationId: string,
): void {
  const held = queryClient.getQueryData<Unread>(chatKeys.unread);
  if (unreadIn(held, conversationId)?.marked)
    void setMarkedUnread(queryClient, client, conversationId, false).catch(() => {});
}

/** The query that holds it: read once and on every Welcome, kept current by events and answers. */
export function unreadQuery(
  queryClient: QueryClient,
  client: ClientSource<typeof chat.ConversationService>,
) {
  return {
    queryKey: chatKeys.unread,
    queryFn: async ({ signal }: { signal?: AbortSignal }): Promise<Unread> => {
      const before = queryClient.getQueryData<Unread>(chatKeys.unread) ?? {};
      const { states } = await client().getUnreadCounts({}, { signal });
      const unread: Unread = {};
      // Nothing is unread in what the answer leaves out. How new its state was is remembered, so
      // that an even older answer is still told apart.
      for (const [id, { state }] of Object.entries(before))
        if (state.requestState !== chat.RequestState.PENDING)
          unread[id] = { state: nothingUnread(state), arrivals: [] };
      for (const state of states)
        unread[state.conversationId] = { state: stateOf(state), arrivals: [] };
      return unread;
    },
    staleTime: Number.POSITIVE_INFINITY,
    // What was pushed while the answer was on its way is applied to it again.
    persister: journal,
  };
}
