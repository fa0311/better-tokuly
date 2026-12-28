import { type chat, common, type groupInvites } from "@tokuly/api";
import type { ClientSource } from "../query";
import { chatKeys } from "./keys";
import { isNamedGroup, manages } from "./model";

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
export const groupInviteSubject = (invite: groupInvites.GroupInvite) => ({
  type: common.SubjectType.GROUP_INVITE,
  id: invite.code,
});

/** What an invite may be limited to when it is made: seconds until it expires, and people (0 = no limit). */
export const GROUP_INVITE_EXPIRIES = [3600, 86_400, 7 * 86_400, 30 * 86_400, 0] as const;
export const GROUP_INVITE_EXPIRY_DEFAULT = 7 * 86_400;
export const GROUP_INVITE_USES = [0, 1, 10, 50, 100] as const;

/** The key under `chat:invite.*` that names one of [`GROUP_INVITE_EXPIRIES`]. */
export function groupInviteExpiryKey(seconds: (typeof GROUP_INVITE_EXPIRIES)[number]) {
  switch (seconds) {
    case 0:
      return "invite.noExpiry" as const;
    case 3600:
      return "invite.expiryHour" as const;
    case 86_400:
      return "invite.expiryDay" as const;
    case 604_800:
      return "invite.expiryWeek" as const;
    default:
      return "invite.expiryMonth" as const;
  }
}

/** Whether the viewer may make invites here: a manager, or any member where the group says so. */
export function canInvite(conversation: chat.Conversation): boolean {
  return (
    isNamedGroup(conversation) &&
    (manages(conversation.viewer?.role) || conversation.membersCanInvite)
  );
}

const nextCursorOf = (page: { page?: { nextCursor: string } | undefined }) =>
  page.page?.nextCursor || undefined;

/** The reads of a group's invites. All but `invites` and `preview` are for the owner and admins. */
export const groupInviteQueries = {
  invites: (client: Invites, conversationId: string) => ({
    queryKey: chatKeys.invites(conversationId),
    queryFn: async () => (await client().listGroupInvites({ conversationId })).invites,
  }),

  /** Who joined by one invite, latest first. */
  uses: (client: Invites, conversationId: string, inviteId: string) => ({
    queryKey: chatKeys.inviteUses(inviteId),
    queryFn: ({ pageParam }: { pageParam: string }) =>
      client().listGroupInviteUses({ conversationId, inviteId, page: { cursor: pageParam } }),
    initialPageParam: "",
    getNextPageParam: nextCursorOf,
  }),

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
