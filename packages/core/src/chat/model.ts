import { chat, type common, toMillis } from "@tokuly/api";
import { isBeingWritten } from "./answer";
import type { ListFilter } from "./keys";
import { accountOf, personId, type Who } from "./person";
import type { Timeline } from "./timeline";

/** Pure reading helpers for the chat messages of the API. No state, no I/O. */

/** A group, anonymous (`./shown`) or not. */
export function isGroup(conversation: Pick<chat.Conversation, "kind">): boolean {
  return (
    conversation.kind === chat.ConversationKind.GROUP ||
    conversation.kind === chat.ConversationKind.ANONYMOUS_GROUP ||
    conversation.kind === chat.ConversationKind.SECRET_GROUP
  );
}

/** A secret talk: end-to-end encrypted, of two friends or of a group of them. */
export function isSecret(conversation: Pick<chat.Conversation, "kind">): boolean {
  return (
    conversation.kind === chat.ConversationKind.SECRET ||
    conversation.kind === chat.ConversationKind.SECRET_GROUP
  );
}

/**
 * Whether the server has a group's name and icon, and links that let people in. A secret one has none
 * of these: what it is called only its devices know, and whoever holds a link could read it.
 */
export const isNamedGroup = (conversation: Pick<chat.Conversation, "kind">): boolean =>
  isGroup(conversation) && !isSecret(conversation);

/**
 * Whether it is a circle of friends with rooms of its own: its voice room (たまり場), a watch party and
 * a study room started from it. A voice would tell who a persona is, and what a room does is not
 * end-to-end encrypted, so an anonymous and a secret group have none.
 */
export const hasRooms = (conversation: Pick<chat.Conversation, "kind">): boolean =>
  conversation.kind === chat.ConversationKind.GROUP;

/** The page of a group: who is in it, its rooms, how it is set. */
export const groupPagePath = (conversationId: string): string => `/chat/${conversationId}/info`;

/** Whether the person is in a conversation no more, which left their list: they left it, or were removed. */
export const hasLeft = ({ reason }: chat.ConversationRemoved): boolean =>
  reason === chat.ConversationRemovalReason.LEFT ||
  reason === chat.ConversationRemovalReason.REMOVED;

/** Whether nothing can be written there again: the person is in it no more, or it was closed for everybody. */
export const isOver = (event: chat.ConversationRemoved): boolean =>
  hasLeft(event) || event.reason === chat.ConversationRemovalReason.CLOSED;

/** The members whose faces stand for a group without a picture of its own; none when there are too few of them. */
export function groupFaces({ members }: Pick<chat.Conversation, "members">): chat.Person[] {
  return members.length < 2 ? [] : members.slice(0, 4);
}

/** The other person of a direct conversation (undefined for groups). */
export function peerOf(
  conversation: chat.Conversation,
  myId: string,
): common.UserSummary | undefined {
  if (isGroup(conversation)) return undefined;
  const { members } = conversation;
  return accountOf(members.find((member) => personId(member) !== myId) ?? members[0]);
}

/** Whether a conversation matches a search typed into a list (its name, its members' names and handles). */
export function matchesQuery(
  conversation: chat.Conversation,
  myId: string,
  query: string,
  who: Who,
): boolean {
  const needle = query.trim().toLowerCase().replace(/^@/, "");
  if (!needle) return true;
  const haystack = [
    conversation.name,
    ...conversation.members
      .filter((member) => personId(member) !== myId)
      .flatMap((member) => {
        const shown = who(member);
        return shown ? [shown.displayName, shown.handle] : [];
      }),
  ];
  return haystack.some((value) => value.toLowerCase().includes(needle));
}

/** Whether a mute is in force right now (a timed mute ends by itself). */
export function isMuted(viewer: chat.ViewerState | undefined, nowMs = Date.now()): boolean {
  if (!viewer?.muted) return false;
  return !viewer.mutedUntil || toMillis(viewer.mutedUntil) > nowMs;
}

/** Whether somebody is silenced right now (a timed silence ends by itself). */
export function isSilenced(
  state: Pick<chat.ViewerState | chat.Member, "silenced" | "silencedUntil"> | undefined,
  nowMs = Date.now(),
): boolean {
  if (!state?.silenced) return false;
  return !state.silencedUntil || toMillis(state.silencedUntil) > nowMs;
}

/** Whether any list shows it: a direct conversation only once somebody wrote in it. */
export function isListed(conversation: Pick<chat.Conversation, "kind" | "lastSeq">): boolean {
  return isGroup(conversation) || isSecret(conversation) || conversation.lastSeq > 0n;
}

/**
 * The list a conversation shows up in for its viewer, as the server lists
 * them. `null`: in none (hidden, declined, or a direct conversation nobody
 * has written in yet).
 */
export function listOf(conversation: chat.Conversation): ListFilter | null {
  const viewer = conversation.viewer;
  if (!viewer || viewer.hidden) return null;
  if (!isListed(conversation)) return null;
  switch (viewer.requestState) {
    case chat.RequestState.PENDING:
      return "requests";
    case chat.RequestState.DECLINED:
      return null;
    default:
      return viewer.archived ? "archived" : "inbox";
  }
}

/** List order: pinned conversations first, then the latest activity. */
export function compareConversations(a: chat.Conversation, b: chat.Conversation): number {
  const pinned = Number(b.viewer?.pinned ?? false) - Number(a.viewer?.pinned ?? false);
  if (pinned !== 0) return pinned;
  const activity = toMillis(b.lastActivityAt) - toMillis(a.lastActivityAt);
  if (activity !== 0) return activity;
  return a.id < b.id ? 1 : a.id > b.id ? -1 : 0;
}

/** The later of two sequence numbers. */
export function laterSeq(a: bigint, b: bigint): bigint {
  if (a > b) return a;
  return b;
}

/** The `seq` up to which nothing is missing at the end of a window of messages. */
export function reachedSeq(timeline: Pick<Timeline, "messages" | "reachedSeq">): bigint {
  return laterSeq(timeline.messages.at(-1)?.seq ?? 0n, timeline.reachedSeq ?? 0n);
}

/** Whether the conversation takes anything from the viewer: a reaction, if not a message. */
export function isOpen(conversation: chat.Conversation): boolean {
  return !conversation.readOnly && conversation.viewer?.requestState !== chat.RequestState.DECLINED;
}

export type WhyNotWrite = "readOnly" | "onlyManagers" | "silenced";

/** Why the viewer may not write here; undefined when they may. */
export function whyNotWrite(
  conversation: chat.Conversation,
  nowMs = Date.now(),
): WhyNotWrite | undefined {
  if (!isOpen(conversation)) return "readOnly";
  if (manages(conversation.viewer?.role)) return undefined;
  if (conversation.onlyManagersPost) return "onlyManagers";
  return isSilenced(conversation.viewer, nowMs) ? "silenced" : undefined;
}

/** Whether the viewer may write here at all. */
export function canWrite(conversation: chat.Conversation): boolean {
  return whyNotWrite(conversation) === undefined;
}

/** Owner or admin of a group. */
export function manages(role: chat.MemberRole | undefined): boolean {
  return role === chat.MemberRole.OWNER || role === chat.MemberRole.ADMIN;
}

/** Whether a message adds to other members' unread counts (as the server counts). */
export function countsAsUnread(message: chat.Message): boolean {
  return (
    (Boolean(message.sender) || message.asGroup) &&
    message.kind !== chat.MessageKind.SYSTEM &&
    !message.deleted &&
    !message.encrypted?.control
  );
}

/** Whether a message mentions `userId`, by handle or through `@all`. */
export function mentionsUser(message: chat.Message, userId: string): boolean {
  return (
    message.mentionsEveryone ||
    message.mentions.some((mention) => personId(mention.user) === userId)
  );
}

/** Kinds a person wrote themselves (as opposed to system, call and POV request entries). */
export function isUserContent(message: chat.Message): boolean {
  switch (message.kind) {
    case chat.MessageKind.TEXT:
    case chat.MessageKind.STAMP:
    case chat.MessageKind.MEDIA:
    case chat.MessageKind.LOCATION:
    case chat.MessageKind.HELLO:
    case chat.MessageKind.VIEW_ONCE:
    case chat.MessageKind.POLL:
      return true;
    default:
      return false;
  }
}

/** What can be done to a message, by the rules of the API. */
export interface MessageAbilities {
  reply: boolean;
  react: boolean;
  copy: boolean;
  edit: boolean;
  forward: boolean;
  pin: boolean;
  delete: boolean;
  translate: boolean;
}

export function abilitiesOf(
  message: chat.Message,
  context: {
    myId: string;
    role: chat.MemberRole | undefined;
    writable: boolean;
    /** The conversation takes something from the viewer at all, though it may not be a message. */
    open: boolean;
    accepted: boolean;
    editWindowSeconds: number;
    nowMs?: number;
  },
): MessageAbilities {
  const mine = personId(message.sender) === context.myId;
  // The AI is not given what another persona wrote: whether it may is a setting of their account.
  const anothers =
    (message.asGroup || message.sender?.who.case === "personaId") && !(mine && !message.forwarded);
  const content = isUserContent(message) && !message.deleted;
  const active = context.writable && context.accepted;
  const isPovReply = Boolean(message.povReply);
  // A secret talk's message (shown decrypted, or not readable here): the server
  // cannot forward, pin or translate what it cannot read.
  const secret = message.encrypted !== undefined;
  const once = message.kind === chat.MessageKind.VIEW_ONCE;
  const editable =
    mine &&
    active &&
    content &&
    !message.forwarded &&
    !isPovReply &&
    (message.kind === chat.MessageKind.TEXT || message.kind === chat.MessageKind.MEDIA) &&
    (context.nowMs ?? Date.now()) - toMillis(message.createdAt) < context.editWindowSeconds * 1000;
  return {
    reply: content && context.writable,
    react: content && context.open && context.accepted,
    copy: content && message.text.length > 0,
    edit: editable,
    // The server passes on, and the AI is given, whole answers.
    forward:
      content &&
      !isBeingWritten(message) &&
      !secret &&
      !once &&
      message.kind !== chat.MessageKind.POLL &&
      message.kind !== chat.MessageKind.HELLO &&
      !isPovReply,
    pin: content && active && !secret && !once,
    delete: (content || (secret && !message.deleted)) && (mine || manages(context.role)),
    translate:
      content && !isBeingWritten(message) && !secret && !anothers && message.text.trim().length > 0,
  };
}

/** A participant of a call in a given state. */
export function participantState(call: chat.Call, userId: string): chat.CallParticipantState {
  return (
    call.participants.find((participant) => participant.user?.id === userId)?.state ??
    chat.CallParticipantState.UNSPECIFIED
  );
}

/** Whether this call should ring for `userId` right now. */
export function ringsFor(call: chat.Call, userId: string): boolean {
  return (
    call.state === chat.CallState.RINGING &&
    call.startedBy?.id !== userId &&
    participantState(call, userId) === chat.CallParticipantState.RINGING
  );
}

/** Whether `userId` did not pick this call up: it rang for them, and they never answered. */
export function missedBy(call: chat.Call, userId: string): boolean {
  if (call.startedBy?.id === userId) return false;
  const state = participantState(call, userId);
  return (
    state === chat.CallParticipantState.MISSED ||
    (call.state === chat.CallState.ENDED && state === chat.CallParticipantState.RINGING)
  );
}

/** The people connected to a call. */
export function joinedParticipants(call: chat.Call): common.UserSummary[] {
  return call.participants.flatMap((participant) =>
    participant.state === chat.CallParticipantState.JOINED && participant.user
      ? [participant.user]
      : [],
  );
}
