import { chat, create, toMillis } from "@tokuly/api";
import { grown, withLaterAnswer } from "./answer";
import { reachedSeq } from "./model";
import { personId } from "./person";
import { laterPoll } from "./poll";

/**
 * The messages of one conversation the client holds: one unbroken stretch,
 * oldest first, with the cursors to continue in both directions. It is at the
 * "live end" while `hasNewer` is false: new messages are then appended as
 * they arrive.
 */
export interface Timeline {
  messages: chat.Message[];
  olderCursor: string;
  hasOlder: boolean;
  newerCursor: string;
  hasNewer: boolean;
  /**
   * How far the window is known to reach (`reachedSeq`), when that is past its newest message: the
   * ones after it disappeared. A copy kept by an earlier version has none.
   */
  reachedSeq?: bigint;
}

/** One page of `ListMessages`, reduced to what a timeline keeps. */
export type MessagePage = Pick<
  chat.ListMessagesResponse,
  "messages" | "olderCursor" | "hasOlder" | "newerCursor" | "hasNewer"
> &
  Partial<Pick<chat.ListMessagesResponse, "reachedSeq">>;

export function timelineOf(page: MessagePage): Timeline {
  return {
    messages: sorted(page.messages),
    olderCursor: page.olderCursor,
    hasOlder: page.hasOlder,
    newerCursor: page.newerCursor,
    hasNewer: page.hasNewer,
    reachedSeq: page.reachedSeq,
  };
}

function sorted(messages: chat.Message[]): chat.Message[] {
  return [...messages].sort((a, b) => (a.seq < b.seq ? -1 : a.seq > b.seq ? 1 : 0));
}

/**
 * Joins two stretches, the copy in `fresh` winning for messages in both. A
 * page read before a message changed may hold its old copy: the changes
 * pushed meanwhile are applied again after it (`pushAfter`, `MessagePager`).
 */
function union(held: chat.Message[], fresh: chat.Message[]): chat.Message[] {
  const byId = new Map(held.map((message) => [message.id, message]));
  for (const message of fresh) {
    const before = byId.get(message.id);
    byId.set(message.id, before ? withLaterAnswer(before, message) : message);
  }
  return sorted([...byId.values()]);
}

/** Adds a page fetched with `before: olderCursor`. */
export function withOlder(timeline: Timeline, page: MessagePage): Timeline {
  return {
    ...timeline,
    messages: union(timeline.messages, page.messages),
    olderCursor: page.olderCursor,
    hasOlder: page.hasOlder,
  };
}

/** Adds a page fetched with `after: newerCursor`. */
export function withNewer(timeline: Timeline, page: MessagePage): Timeline {
  return {
    ...timeline,
    messages: union(timeline.messages, page.messages),
    newerCursor: page.newerCursor,
    hasNewer: page.hasNewer,
    reachedSeq: reachedSeq({ messages: page.messages, reachedSeq: page.reachedSeq }),
  };
}

/** Whether a message that just arrived would leave a hole behind the end of the window. */
export function leavesGap(timeline: Timeline, message: chat.Message): boolean {
  const reached = reachedSeq(timeline);
  return reached > 0n && message.seq > reached + 1n;
}

/**
 * A window that may be out of date (kept on the device, or from before the connection dropped) after
 * the newest messages were read: these are as the server says (what was edited or unsent since),
 * what is held from before them stays where it is. `undefined` when messages between the two are in
 * neither.
 */
export function withNewest(held: Timeline, page: MessagePage): Timeline | undefined {
  const newest = timelineOf(page);
  if (!newest.hasOlder) return newest;
  const start = newest.messages[0]?.seq;
  if (start === undefined || start > reachedSeq(held) + 1n) return undefined;
  const before = held.messages.filter((message) => message.seq < start);
  if (before.length === 0) return newest;
  return {
    ...newest,
    messages: [...before, ...newest.messages],
    olderCursor: held.olderCursor,
    hasOlder: held.hasOlder,
  };
}

/**
 * How long an opening conversation waits for messages it knows are missing (`opensBehind`): on a
 * connection that brings nothing, what is held shows after that.
 */
export const OPENS_BEHIND_MS = 1_500;

/**
 * Whether a conversation being opened holds a window that ends before its newest message (`lastSeq`)
 * while the rest is being read: it then opens once that is there, at "unread from here", instead of
 * opening on what is held and moving on. Without a connection nothing is being read, and it opens
 * on what is held.
 */
export function opensBehind(
  held: Timeline | undefined,
  lastSeq: bigint,
  fetchStatus: "fetching" | "paused" | "idle",
): boolean {
  return (
    held !== undefined && !held.hasNewer && fetchStatus === "fetching" && reachedSeq(held) < lastSeq
  );
}

/**
 * Adds a message that was just created. Nothing changes while the timeline
 * is not at the live end (the reader is somewhere in the history; the message
 * comes with the pages on the way back), nor when messages between the
 * newest one held and this one are missing (they are fetched, and it with
 * them): the window stays one unbroken stretch.
 */
export function withCreated(timeline: Timeline, message: chat.Message): Timeline {
  if (timeline.hasNewer || leavesGap(timeline, message)) return timeline;
  const held = timeline.messages.find((candidate) => candidate.id === message.id);
  if (held)
    return {
      ...timeline,
      messages: timeline.messages.map((candidate) =>
        candidate === held ? mergeMessage(held, message) : candidate,
      ),
    };
  return { ...timeline, messages: sorted([...timeline.messages, message]) };
}

/**
 * The stored copy of a message after an event about it. Events are built for
 * everyone, so what only this viewer knows (how many read it, which reactions
 * are theirs, what they voted for) is carried over from the copy already held.
 */
export function mergeMessage(held: chat.Message, incoming: chat.Message): chat.Message {
  const latest = withLaterAnswer(held, incoming);
  const mine = new Set(
    held.reactions.filter((reaction) => reaction.reactedByMe).map((reaction) => reaction.emoji),
  );
  return {
    ...latest,
    readCount: Math.max(held.readCount, latest.readCount),
    poll: laterPoll(held.poll, latest.poll, false),
    reactions: latest.reactions.map((reaction) =>
      mine.has(reaction.emoji) && !reaction.reactedByMe
        ? { ...reaction, reactedByMe: true }
        : reaction,
    ),
  };
}

/** Replaces a message with its changed version; unknown messages are ignored. */
export function withUpdated(
  timeline: Timeline,
  message: chat.Message,
  fromEvent: boolean,
): Timeline {
  if (!timeline.messages.some((held) => held.id === message.id)) return timeline;
  return {
    ...timeline,
    messages: timeline.messages.map((held) =>
      held.id === message.id
        ? fromEvent
          ? mergeMessage(held, message)
          : { ...withLaterAnswer(held, message), poll: laterPoll(held.poll, message.poll, true) }
        : held,
    ),
  };
}

/** An answer of Tokuly Bot has more words. */
export function withGrown(timeline: Timeline, answer: chat.AnswerGrew): Timeline {
  if (!timeline.messages.some((held) => held.id === answer.messageId)) return timeline;
  return { ...timeline, messages: timeline.messages.map((held) => grown(held, answer)) };
}

/** The reactions of a message after one person added or removed an emoji. */
export function reactionsAfter(
  reactions: chat.ReactionCount[],
  change: { emoji: string; added: boolean; count: number; byMe: boolean },
): chat.ReactionCount[] {
  const held = reactions.find((reaction) => reaction.emoji === change.emoji);
  const reactedByMe = change.byMe ? change.added : (held?.reactedByMe ?? false);
  if (change.count <= 0) return reactions.filter((reaction) => reaction.emoji !== change.emoji);
  if (!held)
    return [
      ...reactions,
      create(chat.ReactionCountSchema, { emoji: change.emoji, count: change.count, reactedByMe }),
    ];
  return reactions.map((reaction) =>
    reaction === held ? { ...reaction, count: change.count, reactedByMe } : reaction,
  );
}

/** Applies a reaction change to the message it belongs to. */
export function withReaction(
  timeline: Timeline,
  messageId: string,
  change: { emoji: string; added: boolean; count: number; byMe: boolean },
): Timeline {
  if (!timeline.messages.some((held) => held.id === messageId)) return timeline;
  return {
    ...timeline,
    messages: timeline.messages.map((held) =>
      held.id === messageId ? { ...held, reactions: reactionsAfter(held.reactions, change) } : held,
    ),
  };
}

// ───────────────────────────── Rows ─────────────────────────────

/** Local sending state of a message that is not on the server yet. */
export interface PendingState {
  /** `waiting`: it got no answer, and goes out by itself when it can. */
  status: "sending" | "waiting" | "failed";
  /** 0..1 while attachments upload. */
  progress?: number;
  /** Why it failed, ready to show. */
  error?: string;
}

/** One line of the conversation as drawn. */
export type Row =
  | { type: "day"; key: string; at: number }
  | { type: "unread"; key: string }
  /** The room of a message that disappeared while the conversation is open (`./gone-rows`). */
  | { type: "gone"; key: string }
  | {
      type: "message";
      key: string;
      message: chat.Message;
      /** First of a run by the same sender: gets the name and avatar. */
      first: boolean;
      /** Last of a run: gets the time and the bubble's tail. */
      last: boolean;
      pending?: PendingState;
    };

/**
 * A row's identity. A message is known by its sender's idempotency key where
 * it has one, so the bubble shown while sending is the same row as the stored
 * message that replaces it.
 */
export function rowKey(message: chat.Message): string {
  const sender = personId(message.sender);
  return message.clientId && sender ? `c:${sender}:${message.clientId}` : message.id;
}

/** Messages by the same person less than this apart are drawn as one run. */
const RUN_GAP_MS = 3 * 60_000;

function dayOf(ms: number): string {
  const date = new Date(ms);
  return `${date.getFullYear()}-${date.getMonth() + 1}-${date.getDate()}`;
}

/** Whether a message is drawn as a bubble of its sender (and not as a centred notice). */
export function isBubble(message: chat.Message): boolean {
  return (
    message.kind !== chat.MessageKind.SYSTEM &&
    message.kind !== chat.MessageKind.CALL &&
    message.kind !== chat.MessageKind.POV_REQUEST
  );
}

/** How many of these messages somebody else sent after `seq`: what came while the reader was further up. */
export const arrivedAfter = (
  messages: readonly chat.Message[],
  seq: bigint,
  myId: string,
): number =>
  messages.filter((message) => message.seq > seq && personId(message.sender) !== myId).length;

/** What the rows around a message need to know of it: who sent it, when, and how it is drawn. */
export interface RowPlace {
  senderId: string | undefined;
  /** Posted as the group: a run of its own among the sender's messages. */
  asGroup: boolean;
  at: number;
  bubble: boolean;
  /** A line of the conversation itself, sent by nobody. */
  system: boolean;
}

export const placeOf = (message: chat.Message): RowPlace => ({
  senderId: personId(message.sender),
  asGroup: message.asGroup,
  at: toMillis(message.createdAt),
  bubble: isBubble(message),
  system: message.kind === chat.MessageKind.SYSTEM,
});

function sameRun(a: RowPlace, b: RowPlace): boolean {
  return (
    a.bubble &&
    b.bubble &&
    a.senderId === b.senderId &&
    a.asGroup === b.asGroup &&
    Math.abs(b.at - a.at) < RUN_GAP_MS &&
    dayOf(a.at) === dayOf(b.at)
  );
}

/** One entry of the conversation on its way to a row. */
interface Entry extends RowPlace {
  key: string;
  seq: bigint;
  /** None: it disappeared, and its room is left. */
  message?: chat.Message;
  pending?: PendingState;
}

const entryOf = (message: chat.Message, pending?: PendingState): Entry => ({
  ...placeOf(message),
  key: rowKey(message),
  seq: message.seq,
  message,
  pending,
});

/**
 * Lays the messages out as rows: a day separator where the date changes, the
 * "unread from here" divider before the first message after `unreadAfterSeq`
 * that someone else sent, and runs of bubbles by the same sender. The room of
 * one that disappeared (`gone`) counts like the message for what is around it.
 */
export function buildRows(
  messages: chat.Message[],
  options: {
    pending?: { message: chat.Message; state: PendingState }[];
    gone?: (RowPlace & { key: string; seq: bigint })[];
    unreadAfterSeq?: bigint;
    myId: string;
  },
): Row[] {
  const rows: Row[] = [];
  const stored: Entry[] = messages.map((message) => entryOf(message));
  if (options.gone?.length) {
    stored.push(...options.gone);
    stored.sort((a, b) => (a.seq < b.seq ? -1 : a.seq > b.seq ? 1 : 0));
  }
  const all = [
    ...stored,
    ...(options.pending ?? []).map((entry) => entryOf(entry.message, entry.state)),
  ];
  let day = "";
  let dividerPlaced = options.unreadAfterSeq === undefined;

  all.forEach((entry, index) => {
    const { message, pending } = entry;
    const entryDay = dayOf(entry.at);
    if (entryDay !== day) {
      day = entryDay;
      rows.push({ type: "day", key: `day:${entryDay}`, at: entry.at });
    }
    if (
      !dividerPlaced &&
      !pending &&
      entry.seq > options.unreadAfterSeq! &&
      entry.senderId !== options.myId &&
      !entry.system
    ) {
      dividerPlaced = true;
      rows.push({ type: "unread", key: "unread" });
    }
    if (!message) {
      rows.push({ type: "gone", key: entry.key });
      return;
    }
    const previous = all[index - 1];
    const next = all[index + 1];
    const above = rows.at(-1)?.type;
    const afterDivider = above !== "message" && above !== "gone";
    rows.push({
      type: "message",
      key: entry.key,
      message,
      first: afterDivider || !previous || !sameRun(previous, entry),
      last: !next || !sameRun(entry, next),
      pending,
    });
  });
  return rows;
}
