import { type Timestamp, toMillis, video } from "@tokuly/api";
import type { PersonLike, PersonRole } from "../identity";
import type { SharedPlayback } from "./party-sync";

const { PartyLeaveReason, PartyRole, PartyEndReason } = video;

/** Someone came or went: a line in the chat that is not a message. */
export interface PartyNotice {
  id: string;
  kind: "joined" | "left" | "removed";
  name: string;
  atMs: number;
}

/** Why the viewer is no longer in the room. */
export type PartyExit =
  | { kind: "ended"; reason: video.PartyEndReason }
  | { kind: "removed" }
  | { kind: "timedOut" }
  | { kind: "left" };

/** A watch party as the screen of one of its members holds it. */
export interface PartyRoomState {
  party: video.Party;
  self: video.PartyMember;
  /** Everyone present, host first. */
  members: video.PartyMember[];
  messages: video.PartyMessage[];
  notices: PartyNotice[];
  /** The party's playback as last set, with the sequence number it carried. */
  playback: SharedPlayback & { sequence: bigint; changedByMemberId: string };
  /** Server clock minus this device's clock, in milliseconds. */
  clockOffsetMs: number;
  exit?: PartyExit;
}

/** A change to the room, safe to apply again to a newer read of it. */
export type PartyUpdate = (current: PartyRoomState) => PartyRoomState;

/** How often a member says they are still there, and reads the playback in case a push was lost. */
export const PARTY_HEARTBEAT_MS = 20_000;
/** How often every player is checked against the party's playback. */
export const PARTY_SYNC_INTERVAL_MS = 2500;
/** A long party's chat keeps its latest entries only; what scrolled away hours ago is let go. */
export const PARTY_CHAT_LIMIT = 200;
/** The longest message the party's chat takes. */
export const PARTY_MESSAGE_MAX = 500;

/** The room as a screen holds it, in the query cache so that pushes and reads share it. */
/** The landing page of a party's link, for anyone; signed in it leads on to `/party/<code>`. */
export const partyHref = (code: string): string => `/join/party/${encodeURIComponent(code)}`;

export const partyRoomKey = (partyId: string) => ["video", "party-room", partyId] as const;

function latest<T>(entries: T[]): T[] {
  return entries.length > PARTY_CHAT_LIMIT ? entries.slice(-PARTY_CHAT_LIMIT) : entries;
}

function shared(playback: video.PartyPlayback | undefined): PartyRoomState["playback"] {
  return {
    playing: playback?.playing ?? false,
    positionSeconds: playback?.positionSeconds ?? 0,
    rate: playback?.rate || 1,
    updatedAtMs: toMillis(playback?.updatedAt),
    sequence: playback?.sequence ?? 0n,
    changedByMemberId: playback?.changedByMemberId ?? "",
  };
}

function offsetFrom(serverTime: Timestamp | undefined, fallback: number): number {
  return serverTime ? toMillis(serverTime) - Date.now() : fallback;
}

/** Host first, then co-hosts, then by arrival: the order the member list is shown in. */
function ordered(members: video.PartyMember[]): video.PartyMember[] {
  const rank = (member: video.PartyMember) =>
    member.role === PartyRole.HOST ? 0 : member.role === PartyRole.COHOST ? 1 : 2;
  return [...members].sort(
    (a, b) => rank(a) - rank(b) || toMillis(a.joinedAt) - toMillis(b.joinedAt),
  );
}

/** The room as a read of the party gives it, over what was held (`previous`) when it landed. */
export function partyRoomFromSession(
  session: video.PartySession,
  previous?: PartyRoomState,
): PartyRoomState {
  const party = session.party as video.Party;
  const playback = shared(party.playback);
  return {
    party,
    self: session.self as video.PartyMember,
    members: ordered(session.members),
    messages: session.recentMessages,
    notices: previous?.notices ?? [],
    // The playback with the higher sequence: one the heartbeat brought while this was read is newer.
    playback:
      previous && previous.playback.sequence > playback.sequence ? previous.playback : playback,
    clockOffsetMs: offsetFrom(session.serverTime, previous?.clockOffsetMs ?? 0),
    exit: party.endedAt ? { kind: "ended", reason: PartyEndReason.UNSPECIFIED } : previous?.exit,
  };
}

/** The viewer is out of the room, unless the room already knows why. */
export function partyExited(exit: PartyExit): PartyUpdate {
  return (current) => ({ ...current, exit: current.exit ?? exit });
}

/**
 * What a refused call says about the viewer's seat: it is gone (silent for too long), or the
 * party is. Nothing for any other failure.
 */
export function partyExitFromReason(reason: string | undefined): PartyExit | undefined {
  if (reason === "NOT_A_PARTY_MEMBER") return { kind: "timedOut" };
  if (reason === "PARTY_NOT_FOUND") return { kind: "ended", reason: PartyEndReason.UNSPECIFIED };
  return undefined;
}

/** The realtime topic was taken away: the party closed, or the seat went without this screen hearing why. */
export function partyExitFromRevocation(reason: string): PartyExit {
  return reason === "TOPIC_CLOSED"
    ? { kind: "ended", reason: PartyEndReason.UNSPECIFIED }
    : { kind: "removed" };
}

/** The playback an answer carried, and the clock offset measured when it arrived. */
export function withPartyPlayback(
  playback: video.PartyPlayback | undefined,
  serverTime?: Timestamp,
): PartyUpdate {
  const next = shared(playback);
  const measured = serverTime ? offsetFrom(serverTime, 0) : undefined;
  return (current) => ({
    ...current,
    clockOffsetMs: measured ?? current.clockOffsetMs,
    // Older states (a push overtaken by a response, or the other way round) are ignored.
    playback: playback && next.sequence > current.playback.sequence ? next : current.playback,
  });
}

/** A message the party's chat does not show yet, at its end. */
export function withPartyMessage(message: video.PartyMessage): PartyUpdate {
  return (current) =>
    current.messages.some((existing) => existing.id === message.id)
      ? current
      : { ...current, messages: latest([...current.messages, message]) };
}

/**
 * What a pushed event of the party's topic changes in the room; `undefined` for an event that is
 * not the party's. Stamped with the time it arrived (`nowMs`), so that the update gives the same
 * notice when it is applied again. After `partyUpdated` the party is read again as this member
 * sees it: the push leaves the video card out for friends-only videos.
 */
export function partyEventUpdate(
  event: video.VideoEvent["event"],
  nowMs: number,
): PartyUpdate | undefined {
  switch (event.case) {
    case "partyPlayback": {
      const next = shared(event.value);
      return (current) =>
        next.sequence > current.playback.sequence ? { ...current, playback: next } : current;
    }
    case "partyMemberJoined": {
      const member = event.value;
      const noticeId = `joined:${member.id}:${nowMs}`;
      return (current) => {
        const known =
          current.members.some((existing) => existing.id === member.id) ||
          current.notices.some((notice) => notice.id === noticeId);
        const members = ordered([
          ...current.members.filter((existing) => existing.id !== member.id),
          member,
        ]);
        return {
          ...current,
          members,
          party: { ...current.party, memberCount: members.length },
          notices: known
            ? current.notices
            : latest([
                ...current.notices,
                {
                  id: noticeId,
                  kind: "joined" as const,
                  name: member.name,
                  atMs: nowMs + current.clockOffsetMs,
                },
              ]),
        };
      };
    }
    case "partyMemberLeft": {
      const { memberId, reason, memberCount } = event.value;
      const noticeId = `left:${memberId}:${nowMs}`;
      return (current) => {
        if (memberId === current.self.id) {
          const exit: PartyExit =
            reason === PartyLeaveReason.REMOVED
              ? { kind: "removed" }
              : reason === PartyLeaveReason.TIMED_OUT
                ? { kind: "timedOut" }
                : { kind: "left" };
          return { ...current, exit: current.exit ?? exit };
        }
        const leaver = current.notices.some((notice) => notice.id === noticeId)
          ? undefined
          : current.members.find((member) => member.id === memberId);
        return {
          ...current,
          members: current.members.filter((member) => member.id !== memberId),
          party: { ...current.party, memberCount },
          notices: leaver
            ? latest([
                ...current.notices,
                {
                  id: noticeId,
                  kind:
                    reason === PartyLeaveReason.REMOVED ? ("removed" as const) : ("left" as const),
                  name: leaver.name,
                  atMs: nowMs + current.clockOffsetMs,
                },
              ])
            : current.notices,
        };
      };
    }
    case "partyMemberUpdated": {
      const member = event.value;
      return (current) => ({
        ...current,
        self: member.id === current.self.id ? member : current.self,
        members: ordered(
          current.members.map((existing) => (existing.id === member.id ? member : existing)),
        ),
      });
    }
    case "partyMessage":
      return withPartyMessage(event.value);
    case "partyUpdated": {
      const { allowGuests } = event.value;
      return (current) => ({ ...current, party: { ...current.party, allowGuests } });
    }
    case "partyEnded": {
      const { reason } = event.value;
      return (current) => ({ ...current, exit: { kind: "ended", reason } });
    }
    default:
      return undefined;
  }
}

/** What is said about an ended party, by why it ended (keys of the `video` namespace). */
export const PARTY_END_REASON_KEYS: Partial<Record<video.PartyEndReason, string>> = {
  [PartyEndReason.ENDED_BY_HOST]: "party.ended.byHost",
  [PartyEndReason.EMPTY]: "party.ended.empty",
  [PartyEndReason.EXPIRED]: "party.ended.expired",
  [PartyEndReason.VIDEO_UNAVAILABLE]: "party.ended.videoUnavailable",
};

/** One line of the party's chat: a message, or a notice of someone coming or going. */
export type PartyChatEntry =
  | { kind: "message"; atMs: number; message: video.PartyMessage }
  | { kind: "notice"; atMs: number; notice: PartyNotice };

/** The chat's lines in the order they happened. */
export function partyChatEntries(
  state: Pick<PartyRoomState, "messages" | "notices">,
): PartyChatEntry[] {
  return [
    ...state.messages.map(
      (message): PartyChatEntry => ({ kind: "message", atMs: toMillis(message.sentAt), message }),
    ),
    ...state.notices.map(
      (notice): PartyChatEntry => ({ kind: "notice", atMs: notice.atMs, notice }),
    ),
  ].sort((a, b) => a.atMs - b.atMs);
}

/** Who a member is drawn as: their account, or the name a guest came in with, which has no page. */
export const partyPerson = (member: video.PartyMember): PersonLike =>
  member.user ?? { id: member.id, displayName: member.name };

/** What a member is in the party; whether they are a guest is told apart from it. */
export function partyRole({ role }: Pick<video.PartyMember, "role">): PersonRole {
  return role === PartyRole.HOST ? "host" : role === PartyRole.COHOST ? "cohost" : "member";
}

/** What one member may do to another (never to themselves). */
export interface PartyMemberPowers {
  /** Make a plain member a co-host, or take that back. */
  toggleCohost: boolean;
  handOver: boolean;
  remove: boolean;
}

/** The host makes co-hosts, hands the party over and removes anyone; co-hosts remove plain members. */
export function partyMemberPowers(
  viewer: video.PartyMember,
  member: video.PartyMember,
): PartyMemberPowers {
  if (member.id === viewer.id) return { toggleCohost: false, handOver: false, remove: false };
  const isHost = viewer.role === PartyRole.HOST;
  const isCohost = viewer.role === PartyRole.COHOST;
  const promote = isHost && !member.isGuest;
  return {
    toggleCohost: promote,
    handOver: promote,
    remove: isHost || (isCohost && member.role === PartyRole.MEMBER),
  };
}
