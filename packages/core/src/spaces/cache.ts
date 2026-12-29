import type { InfiniteData, QueryClient } from "@tanstack/query-core";
import { chat, fromDate, spaces } from "@tokuly/api";
import { changePages, pushAnswer, pushTo, pushToAll, reread } from "../query";
import { spacesKeys } from "./keys";
import {
  mergeGroupRoom,
  mergeSpace,
  withCounts,
  withoutParticipant,
  withParticipant,
  withPresence,
} from "./model";
import type { GroupRoomPage, ParticipantPage, SpacePage } from "./queries";

/**
 * Rooms in the query cache: a room on its own page and on every list that
 * shows it, a group's room on its page and in the list of them, and what a
 * pushed `SpacesEvent` (and, for a group's room, a `ChatEvent` about the
 * group) changes in them. Both go by
 * `docs/domains/realtime.md#client-contract`, rule 2: their pushes go through `pushTo`,
 * so that a read made before a push cannot undo it (an ended room does not
 * show LIVE again, someone who left is not back on stage, the room of a group
 * the person was taken out of does not come back). What only
 * has to be read again is `reread`.
 */

/** Rewrites a room wherever it is loaded, and in a read of it in flight when it lands. */
export function patchSpace(
  queryClient: QueryClient,
  spaceId: string,
  patch: (space: spaces.Space) => spaces.Space,
): void {
  pushTo<spaces.Space | null>(queryClient, spacesKeys.space(spaceId), patch);
  pushToAll<InfiniteData<SpacePage, string>>(queryClient, spacesKeys.lists, (list) => {
    if (!list.pages.some((page) => page.spaces.some((space) => space.id === spaceId))) return list;
    return {
      ...list,
      pages: list.pages.map((page) => ({
        ...page,
        spaces: page.spaces.map((space) => (space.id === spaceId ? patch(space) : space)),
      })),
    };
  });
}

/** `space` with what only the loaded copy knows (friends inside). */
const asLoaded = (space: spaces.Space) => (loaded: spaces.Space) => ({
  ...space,
  friendsInside: loaded.friendsInside,
});

/**
 * Stores a room the server just returned (with the caller's `viewer`) when
 * nothing can be reading it: a room the caller just opened or scheduled.
 * Everything else goes through `answerSpace`.
 */
export function rememberSpace(queryClient: QueryClient, space: spaces.Space | undefined): void {
  if (!space) return;
  const remembered = asLoaded(space);
  queryClient.setQueryData<spaces.Space | null>(spacesKeys.space(space.id), (loaded) =>
    loaded ? remembered(loaded) : space,
  );
  queryClient.setQueriesData<InfiniteData<SpacePage, string>>(
    { queryKey: spacesKeys.lists },
    (list) =>
      list && {
        ...list,
        pages: list.pages.map((page) => ({
          ...page,
          spaces: page.spaces.map((loaded) =>
            loaded.id === space.id ? remembered(loaded) : loaded,
          ),
        })),
      },
  );
}

/**
 * Stores the room an answer carries (joining, a hand raised, a setting, the
 * room read again before leaving it): `docs/domains/realtime.md#client-contract`, rule 2,
 * an answer is a read. Pass the request as it is sent: what is pushed about
 * the room while it is on its way (the room ended, someone left) is applied
 * after the answer, on the room's page, in every list that shows it, and on a
 * read of them in flight, so the answer does not bring back what came after
 * it. Resolves to the answer; a refusal is thrown on and changes nothing.
 */
export async function answerSpace<A extends { space?: spaces.Space }>(
  queryClient: QueryClient,
  spaceId: string,
  request: Promise<A>,
): Promise<A> {
  const page = spacesKeys.space(spaceId);
  const lists = queryClient
    .getQueryCache()
    .findAll({ queryKey: spacesKeys.lists })
    .map((query) => query.queryKey);
  const answer = await pushAnswer(queryClient, [page, ...lists], request, ({ space }, key) => {
    if (!space) return undefined;
    const remembered = asLoaded(space);
    if (key === page) return remembered;
    return (list: InfiniteData<SpacePage, string>) => ({
      ...list,
      pages: list.pages.map((each) => ({
        ...each,
        spaces: each.spaces.map((loaded) => (loaded.id === space.id ? remembered(loaded) : loaded)),
      })),
    });
  });
  // Not loaded yet: the answer is the first the cache holds of it.
  if (answer.space && queryClient.getQueryData(page) === undefined)
    queryClient.setQueryData(page, answer.space);
  return answer;
}

/**
 * Takes someone who left out of the room's lists of the people inside, and out
 * of a page of them in flight. The list of who is gone (`PAST`) is where they
 * go: it is read again (`refreshPeople`).
 */
function withoutPerson(queryClient: QueryClient, spaceId: string, userId: string): void {
  for (const query of queryClient.getQueryCache().findAll({
    queryKey: spacesKeys.everyParticipants(spaceId),
  })) {
    if (query.queryKey[3] === spaces.ParticipantFilter.PAST) continue;
    pushTo<InfiniteData<ParticipantPage, string>>(queryClient, query.queryKey, (list) => {
      if (!list.pages.some((page) => page.participants.some((entry) => entry.user?.id === userId)))
        return list;
      return {
        ...list,
        pages: list.pages.map((page) => ({
          ...page,
          participants: page.participants.filter((entry) => entry.user?.id !== userId),
        })),
      };
    });
  }
}

/** Rewrites a group's room wherever it is loaded, and in a read of it in flight when it lands. */
export function patchGroupRoom(
  queryClient: QueryClient,
  groupId: string,
  patch: (room: spaces.GroupRoom) => spaces.GroupRoom,
): void {
  pushTo<spaces.GroupRoom | null>(queryClient, spacesKeys.groupRoom(groupId), patch);
  pushTo<InfiniteData<GroupRoomPage>>(queryClient, spacesKeys.groupRooms, (list) =>
    changePages(list, "rooms", (rooms) =>
      rooms.map((room) => (room.groupId === groupId ? patch(room) : room)),
    ),
  );
}

/**
 * Stores the group's room an answer carries, as `answerSpace` does for a room: what is pushed about
 * it while the request is on its way (somebody came in, the caller was taken out of the group) is
 * applied after the answer.
 */
export async function answerGroupRoom<A extends { room?: spaces.GroupRoom }>(
  queryClient: QueryClient,
  groupId: string,
  request: Promise<A>,
): Promise<A> {
  const page = spacesKeys.groupRoom(groupId);
  const answer = await pushAnswer(
    queryClient,
    [page, spacesKeys.groupRooms],
    request,
    ({ room }, key) => {
      if (!room) return undefined;
      if (key === page) return () => room;
      return (list: InfiniteData<GroupRoomPage>) =>
        changePages(list, "rooms", (rooms) =>
          rooms.map((loaded) => (loaded.groupId === groupId ? room : loaded)),
        );
    },
  );
  if (answer.room && queryClient.getQueryData(page) === undefined)
    queryClient.setQueryData(page, answer.room);
  return answer;
}

/** Takes the room of a group the person is not in any more out of everything that is loaded. */
export function forgetGroupRoom(queryClient: QueryClient, groupId: string): void {
  pushTo<spaces.GroupRoom | null>(queryClient, spacesKeys.groupRoom(groupId), () => null);
  pushTo<InfiniteData<GroupRoomPage>>(queryClient, spacesKeys.groupRooms, (list) =>
    changePages(list, "rooms", (rooms) => rooms.filter((room) => room.groupId !== groupId)),
  );
}

/**
 * Brings the rooms of groups in line with an event of the chat domain: who is in a group, how it is
 * called and whether it is there at all is the chat's to say.
 */
export function applyGroupEvent(queryClient: QueryClient, event: chat.ChatEvent["event"]): void {
  switch (event.case) {
    case "conversationUpdated": {
      const group = event.value.conversation;
      if (!group) return;
      const { name, icon, emoji, memberCount } = group;
      patchGroupRoom(queryClient, group.id, (room) => ({
        ...room,
        name,
        icon,
        emoji,
        memberCount,
      }));
      // A group the person came into: its room joins the others.
      const list = queryClient.getQueryData<InfiniteData<GroupRoomPage>>(spacesKeys.groupRooms);
      const listed = list?.pages.some(({ rooms }) =>
        rooms.some((room) => room.groupId === group.id),
      );
      if (group.kind === chat.ConversationKind.GROUP && group.viewer && !listed)
        void reread(queryClient, [spacesKeys.groupRooms, spacesKeys.groupRoom(group.id)]);
      return;
    }
    case "conversationRemoved":
      if (event.value.reason === chat.ConversationRemovalReason.HIDDEN) return;
      forgetGroupRoom(queryClient, event.value.conversationId);
      void reread(queryClient, [spacesKeys.together]);
      return;
    case "groupInvitation":
      // Asked, the person may look at the room; not any more, they may not.
      void reread(queryClient, [spacesKeys.groupRoom(event.value.conversationId)]);
      return;
    default:
      return;
  }
}

/** Lists of people waiting to be read again, by cache and room. */
const pendingLists = new WeakMap<QueryClient, Map<string, ReturnType<typeof setTimeout>>>();

/**
 * Asks for the lists of people inside again, a moment later and once for
 * everything that happened in between: a busy room announces many hands.
 */
function refreshPeople(queryClient: QueryClient, spaceId: string): void {
  let pending = pendingLists.get(queryClient);
  if (!pending) {
    pending = new Map();
    pendingLists.set(queryClient, pending);
  }
  if (pending.has(spaceId)) return;
  const timers = pending;
  timers.set(
    spaceId,
    setTimeout(() => {
      timers.delete(spaceId);
      void reread(queryClient, [spacesKeys.everyParticipants(spaceId)]);
    }, 1200),
  );
}

/**
 * Brings everything that is loaded in line with an event of the spaces
 * domain. Emoji bursts (`reaction`) are not stored anywhere: whoever draws
 * them handles them.
 */
export function applySpacesEvent(
  queryClient: QueryClient,
  event: spaces.SpacesEvent["event"],
  myId: string,
): void {
  switch (event.case) {
    case "spaceUpdated": {
      const pushed = event.value.space;
      if (!pushed) return;
      const loaded = queryClient.getQueryData<spaces.Space | null>(spacesKeys.space(pushed.id));
      const changedState = loaded ? loaded.state !== pushed.state : true;
      patchSpace(queryClient, pushed.id, (space) => mergeSpace(space, pushed, myId));
      if (changedState) {
        // It moved between "upcoming", "live" and "over": the lists it is on changed.
        void reread(queryClient, [spacesKeys.lists, spacesKeys.together]);
        refreshPeople(queryClient, pushed.id);
      }
      return;
    }
    case "participantUpdated": {
      const { spaceId, participant } = event.value;
      if (!participant) return;
      patchSpace(queryClient, spaceId, (space) => withParticipant(space, participant, myId));
      refreshPeople(queryClient, spaceId);
      return;
    }
    case "participantLeft": {
      const { spaceId, userId } = event.value;
      patchSpace(queryClient, spaceId, (space) => withoutParticipant(space, userId, myId));
      withoutPerson(queryClient, spaceId, userId);
      refreshPeople(queryClient, spaceId);
      if (userId === myId && event.value.reason === spaces.SpaceLeaveReason.BANNED) {
        // The room no longer exists for a banned person.
        pushTo<spaces.Space | null>(queryClient, spacesKeys.space(spaceId), () => null);
        void reread(queryClient, [spacesKeys.lists]);
      }
      return;
    }
    case "counts": {
      const counts = event.value;
      const loaded = queryClient.getQueryData<spaces.Space | null>(
        spacesKeys.space(counts.spaceId),
      );
      patchSpace(queryClient, counts.spaceId, (space) => withCounts(space, counts));
      // Listeners come and go without being announced one by one, and so
      // do the hands of listeners who keep their presence to themselves (or
      // stopped sharing it): the count is all the room hears of those.
      if (
        loaded &&
        (loaded.listenerCount !== counts.listenerCount || loaded.handCount !== counts.handCount)
      )
        refreshPeople(queryClient, counts.spaceId);
      return;
    }
    case "stageInvitation": {
      const { spaceId, invited } = event.value;
      patchSpace(queryClient, spaceId, (space) =>
        space.viewer ? { ...space, viewer: { ...space.viewer, stageInvited: invited } } : space,
      );
      return;
    }
    case "spaceInvitation":
      void reread(queryClient, [
        spacesKeys.lists,
        ...(event.value.space ? [spacesKeys.space(event.value.space.id)] : []),
      ]);
      return;
    case "groupRoomUpdated": {
      const pushed = event.value.room;
      if (!pushed) return;
      patchGroupRoom(queryClient, pushed.groupId, (room) => mergeGroupRoom(room, pushed));
      void reread(queryClient, [spacesKeys.together]);
      return;
    }
    case "groupRoomPresence": {
      const presence = event.value;
      // When it was pushed, also when it is replayed on a read that lands later.
      const now = fromDate(new Date());
      patchGroupRoom(queryClient, presence.groupId, (room) => withPresence(room, presence, now));
      void reread(queryClient, [spacesKeys.together]);
      return;
    }
    default:
      return;
  }
}
