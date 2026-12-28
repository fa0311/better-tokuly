import { common, roomInvites, toMillis } from "@tokuly/api";
import type { ClientSource } from "../query";
import type { InviteLink, RoomLinks } from ".";

/**
 * The links of the rooms that ask nothing of who joins but the right to be there: a hangout, a space
 * and a study room. One API for all three (`RoomInviteService`); a link lets in whom its maker could
 * invite by name, and whom the room lets in anyway.
 */

type Invites = ClientSource<typeof roomInvites.RoomInviteService>;

const KINDS = {
  hangout: roomInvites.RoomKind.HANGOUT,
  space: roomInvites.RoomKind.SPACE,
  studyRoom: roomInvites.RoomKind.STUDY_ROOM,
} as const;

/** The kinds of room, as the keys under `invites:room` name them. */
export type RoomKindKey = keyof typeof KINDS;

/** Unset for a kind a newer server has. */
export const roomKindOf = (kind: roomInvites.RoomKind): RoomKindKey | undefined =>
  (Object.keys(KINDS) as RoomKindKey[]).find((key) => KINDS[key] === kind);

/** The page a link opens (`RoomInvite.url` is this on the server's origin). */
export const roomInviteHref = (code: string): string => `/join/room/${encodeURIComponent(code)}`;

/** A link as a thing to share: sent in a chat, it is drawn as the card of the room. */
export const roomInviteSubject = ({ code }: InviteLink) => ({
  type: common.SubjectType.ROOM_INVITE,
  id: code,
});

/** Why a link lets nobody in, or not this person: said in place of the room. */
export const ROOM_INVITE_REFUSALS: readonly string[] = [
  "INVITE_INVALID",
  "HANGOUT_NOT_FOUND",
  "SPACE_NOT_FOUND",
  "ROOM_NOT_FOUND",
  "HANGOUT_FULL",
  "SPACE_FULL",
  "ROOM_FULL",
];

const keys = {
  links: (kind: RoomKindKey, id: string) => ["invites", "links", kind, id] as const,
  uses: (inviteId: string) => ["invites", "uses", inviteId] as const,
  preview: (code: string) => ["invites", "preview", code] as const,
};

const linkOf = (invite: roomInvites.RoomInvite): InviteLink => ({
  id: invite.id,
  code: invite.code,
  url: invite.url,
  active: invite.active,
  creator: invite.creator,
  useCount: invite.useCount,
  maxUses: invite.maxUses,
  expiresAt: invite.expiresAt && toMillis(invite.expiresAt),
  note: "",
});

/** What the links of a room can do for whoever may invite there. The server lists those they may end. */
export function roomLinks(client: Invites, kind: RoomKindKey, id: string): RoomLinks {
  const room = { kind: KINDS[kind], id };
  return {
    key: keys.links(kind, id),
    namespace: "invites",
    list: async () => ({
      items: (await client().listRoomInvites({ room })).invites.map(linkOf),
    }),
    make: async ({ expiresInSeconds, maxUses }) => {
      const { invite } = await client().createRoomInvite({ room, expiresInSeconds, maxUses });
      return invite && linkOf(invite);
    },
    end: (link) => client().revokeRoomInvite({ room, inviteId: link.id }),
    renew: async (link) => {
      const { invite } = await client().resetRoomInvite({ room, inviteId: link.id });
      return invite && linkOf(invite);
    },
    uses: {
      key: (link) => keys.uses(link.id),
      list: async (link, cursor) => {
        const { uses, page } = await client().listRoomInviteUses({
          room,
          inviteId: link.id,
          page: { cursor },
        });
        return {
          items: uses.map(({ user, joinedAt }) => ({ user, joinedAt: toMillis(joinedAt) })),
          nextCursor: page?.nextCursor,
        };
      },
    },
    limitsUses: true,
  };
}

/** The room behind a code, before joining. What it answers a visitor is not what it answers an account. */
export const roomInviteQuery = (client: Invites, code: string) => ({
  queryKey: keys.preview(code),
  queryFn: () => client().previewRoomInvite({ code }),
});
