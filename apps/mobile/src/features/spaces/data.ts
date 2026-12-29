import { useInfiniteQuery, useQuery, useQueryClient } from "@tanstack/react-query";
import { spaces } from "@tokuly/api";
import { groupInviteQueries } from "@tokuly/core/chat";
import { friendsInRooms, groupCalls, spacesQueries, TOGETHER_EVERY_MS } from "@tokuly/core/spaces";
import { SPACES_ANSWERS } from "@tokuly/core/spaces/answers";
import { useIsFocused } from "expo-router";
import { useState } from "react";
import { toast } from "#/components/toast";
import { conversationClient, inviteClient } from "#/features/chat/data";
import { asAccount } from "#/features/session/as-account";
import { api } from "#/lib/api";
import { errorMessage } from "#/lib/errors";
import { say } from "#/lib/say";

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

/** The voice room of one group; `null` where the viewer is neither in it nor asked into it. */
export function useVoiceRoom(groupId: string, enabled = true) {
  return useQuery({ ...spacesQueries.groupRoom(groupRoomClient, groupId), enabled });
}

/** What a person does to a group that its voice room hears of too. */
export const useGroupCalls = () =>
  groupCalls(useQueryClient(), {
    group: conversationClient,
    invites: inviteClient,
    room: groupRoomClient,
  });

/** Accepts or declines an invitation to a group; `answering` is the one on its way. */
export function useRespondToInvite() {
  const calls = useGroupCalls();
  const [answering, setAnswering] = useState("");
  /** Resolves to whether it was answered. */
  const respond = async (groupId: string, accept: boolean): Promise<boolean> => {
    setAnswering(groupId);
    try {
      const answered = await asAccount(() => calls.answer(groupId, accept).then(() => true));
      if (answered && accept) say(SPACES_ANSWERS, "toast.hangoutJoined");
      return answered === true;
    } catch (error) {
      toast.error(errorMessage(error, { namespace: "spaces" }));
      return false;
    } finally {
      setAnswering("");
    }
  };
  return { respond, answering };
}
