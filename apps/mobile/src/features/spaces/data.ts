import { useInfiniteQuery, useQuery, useQueryClient } from "@tanstack/react-query";
import { spaces } from "@tokuly/api";
import { groupInviteQueries } from "@tokuly/core/chat";
import {
  friendsInRooms,
  hangoutCalls,
  hangoutRead,
  hangoutStanding,
  spacesQueries,
  TOGETHER_EVERY_MS,
} from "@tokuly/core/spaces";
import { useIsFocused } from "expo-router";
import { conversationClient, inviteClient, useConversation } from "#/features/chat/data";
import { useMembers } from "#/features/chat/members";
import { useMe } from "#/features/session/store";
import { api } from "#/lib/api";

/**
 * Rooms, those of groups too, in the query cache. The keys, query options and cache
 * edits are `@tokuly/core/spaces`; this file wires them to the phone's API
 * client. Every client is `api()` when called: whoever is signed in now.
 */
export const spaceClient = () => api().service(spaces.SpaceService);
export const groupRoomClient = () => api().service(spaces.GroupRoomService);

/** Whether this server has audio at all, and its limits. */
export function useSpacesConfig() {
  return useQuery(spacesQueries.config(spaceClient));
}

/** One room as the viewer sees it; `null` when there is none for them. */
export function useSpace(spaceId: string) {
  return useQuery({ ...spacesQueries.space(spaceClient, spaceId), enabled: spaceId !== "" });
}

export function useLiveSpaces(scope: spaces.LiveScope, tag = "", language = "") {
  return useInfiniteQuery(spacesQueries.live(spaceClient, scope, tag, language));
}

/** The viewer's own rooms, planned, live and past. */
export function useMySpaces() {
  return useInfiniteQuery(spacesQueries.mine(spaceClient));
}

export function useUpcomingSpaces(tag = "", language = "", remindersOnly = false) {
  return useInfiniteQuery(spacesQueries.upcoming(spaceClient, tag, language, remindersOnly));
}

/** The tags of the public rooms that are on, the most used first. */
export function usePopularTags(language = "") {
  return useQuery(spacesQueries.tags(spaceClient, language));
}

/** Every place somebody the person knows is in right now: asked when a screen comes to show it, and again while it does. */
export function useTogether() {
  return useQuery({
    ...spacesQueries.together(spaceClient),
    refetchOnMount: "always",
    refetchInterval: TOGETHER_EVERY_MS,
    subscribed: useIsFocused(),
  });
}

/** Friends who are inside a room, a group's too, the viewer could enter right now. */
export function useFriendsInRooms(enabled = true) {
  return useQuery({ ...spacesQueries.together(spaceClient), select: friendsInRooms, enabled });
}

/**
 * The people inside a room in one list, and how many listeners it leaves
 * unnamed (they keep their online status to themselves).
 */
export function useParticipants(spaceId: string, filter: spaces.ParticipantFilter, enabled = true) {
  const query = useInfiniteQuery({
    ...spacesQueries.participants(spaceClient, spaceId, filter),
    enabled,
  });
  const pages = query.data?.pages ?? [];
  return {
    people: pages.flatMap((page) => page.participants),
    hiddenCount: pages.reduce((sum, page) => sum + page.hiddenCount, 0),
    paging: query,
  };
}

/** Who is banned from a room (moderators only). */
export function useBans(spaceId: string, enabled: boolean) {
  return useInfiniteQuery({ ...spacesQueries.bans(spaceClient, spaceId), enabled });
}

/** Who holds an invitation to a room (moderators only). */
export function useSpaceInvites(spaceId: string, enabled: boolean) {
  return useInfiniteQuery({ ...spacesQueries.invites(spaceClient, spaceId), enabled });
}

/** The voice rooms of the viewer's groups (hangouts), open ones first. */
export function useGroupRooms() {
  return useInfiniteQuery(spacesQueries.groupRooms(groupRoomClient));
}

/** The groups the viewer was asked into and has not answered. */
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
