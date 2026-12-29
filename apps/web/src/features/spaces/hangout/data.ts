import { useInfiniteQuery, useQuery, useQueryClient } from "@tanstack/react-query";
import { groupInviteQueries } from "@tokuly/core/chat";
import { groupCalls, spacesQueries } from "@tokuly/core/spaces";
import { conversationClient } from "#/features/chat/api";
import { inviteClient } from "#/features/chat/invite-client";
import { groupRoomClient } from "../api";

/** The voice rooms of the caller's groups (hangouts), open ones first. */
export function useGroupRooms() {
  return useInfiniteQuery(spacesQueries.groupRooms(groupRoomClient));
}

/** The voice room of one group; `null` where the caller is neither in it nor asked into it. */
export function useVoiceRoom(groupId: string, enabled = true) {
  return useQuery({ ...spacesQueries.groupRoom(groupRoomClient, groupId), enabled });
}

/** The groups the caller was asked into and has not answered. */
export function useInvitations() {
  return useQuery(groupInviteQueries.invitations(inviteClient));
}

/** What a person does to a group that its voice room hears of too. */
export const useGroupCalls = () =>
  groupCalls(useQueryClient(), {
    group: conversationClient,
    invites: inviteClient,
    room: groupRoomClient,
  });
