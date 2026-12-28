import { type chat, common, type groupInvites, toMillis } from "@tokuly/api";
import type { InviteLink, RoomLinks } from "../invites";
import type { ClientSource } from "../query";
import { chatKeys } from "./keys";
import { isNamedGroup, manages } from "./model";
import { isAnonymous } from "./shown";

/** Invites to a group chat: a link and its QR code that let whoever holds them join. */

type Invites = ClientSource<typeof groupInvites.GroupInviteService>;

/** Why an invite to a group lets nobody in, or not this person: said in place of the group. */
export const GROUP_INVITE_REFUSALS: readonly string[] = [
  "INVITE_INVALID",
  "TOO_MANY_MEMBERS",
  "TOO_MANY_JOIN_REQUESTS",
  "REMOVED_FROM_GROUP",
];

/** The page an invite to a group opens (`GroupInvite.url` is this on the server's origin). */
export const groupInviteHref = (code: string): string => `/join/group/${encodeURIComponent(code)}`;

/** An invite as a thing to share: sent in a chat, its link is drawn as the card of the group. */
export const groupInviteSubject = (code: string) => ({
  type: common.SubjectType.GROUP_INVITE,
  id: code,
});

/** Whether the viewer may make invites here: a manager, or any member where the group says so. */
export function canInvite(conversation: chat.Conversation): boolean {
  return (
    isNamedGroup(conversation) &&
    (manages(conversation.viewer?.role) || conversation.membersCanInvite)
  );
}

const nextCursorOf = (page: { page?: { nextCursor: string } | undefined }) =>
  page.page?.nextCursor || undefined;

const linkOf = (invite: groupInvites.GroupInvite, anonymous: boolean): InviteLink => ({
  id: invite.id,
  code: invite.code,
  url: invite.url,
  active: invite.active,
  creator: invite.creator,
  useCount: anonymous ? undefined : invite.useCount,
  maxUses: invite.maxUses,
  expiresAt: invite.expiresAt && toMillis(invite.expiresAt),
  note: "",
});

/** What the links of a group can do for the viewer (`@tokuly/core/invites`). */
export function groupLinks(client: Invites, conversation: chat.Conversation): RoomLinks {
  const conversationId = conversation.id;
  const anonymous = isAnonymous(conversation);
  const shown = (invite: groupInvites.GroupInvite | undefined) =>
    invite && linkOf(invite, anonymous);
  return {
    key: chatKeys.invites(conversationId),
    namespace: "chat",
    list: async () => ({
      items: (await client().listGroupInvites({ conversationId })).invites.map((invite) =>
        linkOf(invite, anonymous),
      ),
    }),
    make: async ({ expiresInSeconds, maxUses }) =>
      shown(
        (await client().createGroupInvite({ conversationId, expiresInSeconds, maxUses })).invite,
      ),
    end: ({ id }) => client().revokeGroupInvite({ conversationId, inviteId: id }),
    renew: async ({ id }) =>
      shown((await client().resetGroupInvite({ conversationId, inviteId: id })).invite),
    // Who came by which link would tell a manager who a persona is.
    uses:
      manages(conversation.viewer?.role) && !anonymous
        ? {
            key: ({ id }) => chatKeys.inviteUses(id),
            list: async ({ id }, cursor) => {
              const answer = await client().listGroupInviteUses({
                conversationId,
                inviteId: id,
                page: { cursor },
              });
              return {
                items: answer.uses.map(({ user, joinedAt }) => ({
                  user,
                  joinedAt: toMillis(joinedAt),
                })),
                nextCursor: nextCursorOf(answer),
              };
            },
          }
        : undefined,
    limitsUses: !anonymous,
  };
}

/** The reads of who comes by a group's links; all but `preview` are for the owner and admins. */
export const groupInviteQueries = {
  /** Who waits to be let in, oldest first. */
  requests: (client: Invites, conversationId: string) => ({
    queryKey: chatKeys.joinRequests(conversationId),
    queryFn: async () => (await client().listGroupJoinRequests({ conversationId })).requests,
  }),

  /** Who a manager removed, latest first: no invite lets them back in. */
  removed: (client: Invites, conversationId: string) => ({
    queryKey: chatKeys.removedMembers(conversationId),
    queryFn: ({ pageParam }: { pageParam: string }) =>
      client().listRemovedMembers({ conversationId, page: { cursor: pageParam } }),
    initialPageParam: "",
    getNextPageParam: nextCursorOf,
  }),

  /** The group behind a code, before joining. */
  preview: (client: Invites, code: string) => ({
    queryKey: chatKeys.invitePreview(code),
    queryFn: () => client().previewGroupInvite({ code }),
  }),
};
