import { useInfiniteQuery, useQuery, useQueryClient } from "@tanstack/react-query";
import { groupInviteQueries } from "@tokuly/core/chat";
import { hangoutCalls, hangoutRead, hangoutStanding, spacesQueries } from "@tokuly/core/spaces";
import { conversationClient } from "#/features/chat/api";
import { useConversation } from "#/features/chat/conversations";
import { inviteClient } from "#/features/chat/invite-client";
import { useMembers } from "#/features/chat/members";
import { useMe } from "#/stores/session";
import { groupRoomClient } from "../api";

/** The voice rooms of the caller's groups (hangouts), open ones first. */
export function useGroupRooms() {
  return useInfiniteQuery(spacesQueries.groupRooms(groupRoomClient));
}

/** The groups the caller was asked into and has not answered. */
export function useInvitations() {
  return useQuery(groupInviteQueries.invitations(inviteClient));
}

/**
 * One hangout: the room of a group, with the group around it for its members and the invitation for
 * whoever was asked. `reads` are what the page needs for either (`NotRead`).
 */
export function useHangout(groupId: string) {
  const myId = useMe()?.user?.id ?? "";
  const room = useQuery(spacesQueries.groupRoom(groupRoomClient, groupId));
  const invitations = useInvitations();
  const { member, invitation } = hangoutStanding(groupId, room.data, invitations.data);
  const group = useConversation(groupId, member);
  const members = useMembers(groupId, member);
  const asked = useQuery({ ...groupInviteQueries.invited(inviteClient, groupId), enabled: member });
  const read = {
    group: group.data,
    members: members.data?.pages,
    asked: asked.data,
    room: room.data,
  };
  return {
    hangout: member ? hangoutRead(read, myId) : undefined,
    invitation,
    room: room.data,
    group: group.data,
    members,
    reads: member ? [room, group, members, asked] : [room, invitations],
  };
}

/** What a person does to a hangout. */
export const useHangoutCalls = () =>
  hangoutCalls(useQueryClient(), {
    group: conversationClient,
    invites: inviteClient,
    room: groupRoomClient,
  });
