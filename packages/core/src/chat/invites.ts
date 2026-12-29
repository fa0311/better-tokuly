import { type chat, common, type groupInvites, toMillis } from "@tokuly/api";
import type { Said, Told } from "../actions";
import { type InviteLink, READ_AS_OPENED, type RoomLinks } from "../invites";
import { type ClientSource, journal } from "../query";
import { type Capabilities, memberLimitOf } from "./capabilities";
import { chatKeys } from "./keys";
import { hasRooms, isNamedGroup, isSecret, manages } from "./model";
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

/**
 * Whether the viewer may bring friends in by name: any member, who are in at once; in a group that
 * asks first whoever may invite, and the friend answers. In an anonymous group nobody can.
 */
export function canAdd(conversation: chat.Conversation): boolean {
  return !isAnonymous(conversation) && (!conversation.asksFirst || canInvite(conversation));
}

/** What a group's offers go by (`group` of `../actions`). `open`: the viewer is in it and may write there. */
export function groupSaid(
  conversation: chat.Conversation,
  { open, calls, capabilities }: { open: boolean; calls: Told; capabilities: Capabilities },
): Said["group"] {
  return {
    open,
    // Calls are not end-to-end encrypted.
    calls: !isSecret(conversation) && calls,
    adds: canAdd(conversation),
    rooms: hasRooms(conversation),
    full: conversation.memberCount >= memberLimitOf(conversation, capabilities),
  };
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
    // Who came by which link would tell a manager who a persona is. Where links are for friends,
    // whoever made one sees whom it brought.
    uses:
      (manages(conversation.viewer?.role) || conversation.linksForFriends) && !anonymous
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

/** The reads of who is asked into a group and who comes by its links. */
export const groupInviteQueries = {
  /**
   * The groups the viewer was asked into by name and has not answered, latest first. Pushes reach it
   * through `applyChatEvent`.
   */
  invitations: (client: Invites) => ({
    queryKey: chatKeys.invitations,
    queryFn: async ({ signal }: { signal: AbortSignal }) =>
      (await client().listGroupInvitations({}, { signal })).invitations,
    persister: journal,
  }),

  /** Who is asked into a group and has not answered, latest first; for its members. */
  invited: (client: Invites, conversationId: string) => ({
    queryKey: chatKeys.invited(conversationId),
    queryFn: async ({ signal }: { signal: AbortSignal }) =>
      (await client().listInvitedToGroup({ conversationId }, { signal })).invited,
  }),

  /** Who waits to be let in, oldest first; for the owner and admins. */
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

  /** The group behind a code, before joining. Asked each time the link is opened: joining changes it, and so does its end. */
  preview: (client: Invites, code: string) => ({
    queryKey: chatKeys.invitePreview(code),
    queryFn: () => client().previewGroupInvite({ code }),
    ...READ_AS_OPENED,
  }),
};
