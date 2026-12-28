import { useMutation, useQueryClient } from "@tanstack/react-query";
import { type common, maxItems, notes } from "@tokuly/api";
import { inParts } from "@tokuly/core/friends";
import { listKeys, resetListTimeline, storeList } from "@tokuly/core/notes";
import { NOTES_ANSWERS } from "@tokuly/core/notes/answers";
import { toast } from "#/components/toast";
import { errorMessage } from "#/lib/errors";
import { say } from "#/lib/say";
import { asAccount, listClient } from "../data";

const ADDED_AT_ONCE = maxItems(notes.AddListMembersRequestSchema, "userIds") ?? 1;

/**
 * What the viewer does with note lists. Every write is sent as the account
 * that tapped; when another account took over meanwhile `asAccount` answers
 * nothing, and nothing follows (no cache edit, no navigation, no word of it).
 */
const fail = (error: unknown) => toast.error(errorMessage(error, { namespace: "notelists" }));

export interface ListInput {
  name: string;
  description: string;
  public: boolean;
}

/** Makes a list (`list` absent) or changes one; `onSaved` gets it as the server keeps it. The form says a refusal. */
export function useSaveList(
  list: notes.NoteList | undefined,
  onSaved: (saved: notes.NoteList) => void,
) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: ListInput) => {
      const client = listClient();
      return asAccount(async () =>
        list
          ? (await client.updateList({ listId: list.id, ...input })).list
          : (await client.createList(input)).list,
      );
    },
    onSuccess: async (saved) => {
      if (!saved) return;
      storeList(queryClient, saved);
      await queryClient.invalidateQueries({ queryKey: listKeys.all });
      // Going public can drop members; the timeline follows.
      if (list && list.public !== saved.public) await resetListTimeline(queryClient, list.id);
      say(NOTES_ANSWERS, list ? "notelists:toast.listSaved" : "notelists:toast.listCreated");
      onSaved(saved);
    },
  });
}

/** Deletes a list (its owner) or leaves it (a member); `onDone` runs once the server agrees. */
export function useDropList(list: notes.NoteList, onDone: (what: "delete" | "leave") => void) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (what: "delete" | "leave") => {
      const client = listClient();
      return asAccount(async () => {
        if (what === "delete") await client.deleteList({ listId: list.id });
        else await client.leaveList({ listId: list.id });
        return what;
      });
    },
    onSuccess: async (what) => {
      if (!what) return;
      await queryClient.invalidateQueries({ queryKey: listKeys.all });
      if (what === "delete") queryClient.removeQueries({ queryKey: listKeys.list(list.id) });
      else await resetListTimeline(queryClient, list.id);
      say(
        NOTES_ANSWERS,
        what === "delete" ? "notelists:toast.listDeleted" : "notelists:toast.left",
      );
      onDone(what);
    },
    onError: fail,
  });
}

/** Follows or unfollows someone else's public list. */
export function useFollowList(list: notes.NoteList) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => {
      const client = listClient();
      return asAccount(async () => {
        if (!list.following) return (await client.followList({ listId: list.id })).list;
        await client.unfollowList({ listId: list.id });
        return { ...list, following: false, followerCount: Math.max(0, list.followerCount - 1) };
      });
    },
    onSuccess: async (next) => {
      if (!next) return;
      storeList(queryClient, next);
      say(
        NOTES_ANSWERS,
        next.following ? "notelists:toast.followed" : "notelists:toast.unfollowed",
      );
      await queryClient.invalidateQueries({ queryKey: listKeys.followed });
    },
    onError: fail,
  });
}

/** Puts a person on one of the viewer's lists. */
export function useAddMembers() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ listId, users }: { listId: string; users: common.UserSummary[] }) => {
      const client = listClient();
      return asAccount(async () => {
        const answer = await inParts(users, ADDED_AT_ONCE, (userIds) =>
          client.addListMembers({ listId, userIds }),
        );
        return { list: answer?.list };
      });
    },
    onSuccess: (added) => added && storeList(queryClient, added.list),
    onError: fail,
    onSettled: (_added, _error, { listId }) =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: listKeys.members(listId) }),
        resetListTimeline(queryClient, listId),
      ]),
  });
}

/** Takes a person off a list of the viewer's. */
export function useRemoveMember(listId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (userId: string) => {
      const client = listClient();
      return asAccount(async () => {
        const { list } = await client.removeListMembers({ listId, userIds: [userId] });
        return list;
      });
    },
    onSuccess: async (list) => {
      if (!list) return;
      await queryClient.invalidateQueries({ queryKey: listKeys.members(listId) });
      storeList(queryClient, list);
      say(NOTES_ANSWERS, "notelists:toast.removed");
      await resetListTimeline(queryClient, listId);
    },
    onError: fail,
  });
}
