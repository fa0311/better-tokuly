import { type community, toMillis } from "@tokuly/api";
import type { InviteLink, RoomLinks } from "../invites";
import type { ClientSource } from "../query";
import { communityKeys as keys } from "./keys";

type Communities = ClientSource<typeof community.CommunityService>;

/** The server lists the invites that work, and those only. */
const linkOf = (invite: community.Invite): InviteLink => ({
  id: invite.id,
  code: invite.code,
  url: invite.url,
  active: true,
  creator: invite.creator,
  useCount: invite.useCount,
  maxUses: invite.maxUses,
  expiresAt: invite.expiresAt && toMillis(invite.expiresAt),
  note: invite.note,
});

/** What the invites of a community can do (`@tokuly/core/invites`). */
export function communityLinks(client: Communities, communityId: string): RoomLinks {
  return {
    key: keys.invites(communityId),
    namespace: "community",
    list: async (cursor) => {
      const { invites, page } = await client().listInvites({ communityId, page: { cursor } });
      return { items: invites.map(linkOf), nextCursor: page?.nextCursor };
    },
    make: async (terms) => {
      const { invite } = await client().createInvite({ communityId, ...terms });
      return invite && linkOf(invite);
    },
    end: ({ id }) => client().revokeInvite({ inviteId: id }),
    limitsUses: true,
    notes: true,
    codes: true,
  };
}
