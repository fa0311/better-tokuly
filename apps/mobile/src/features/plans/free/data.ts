import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { plans } from "@tokuly/api";
import { type FreeBoardPage, planKeys as keys, patchFreeStatuses } from "@tokuly/core/plans";
import { journal } from "@tokuly/core/query";
import { api } from "#/lib/api";
import { showPlanError } from "../actions";

export const freeClient = () => api().service(plans.FreeService);

const PAGE_SIZE = 30;
const nextCursorOf = (page: { nextCursor: string }) => page.nextCursor || undefined;

/**
 * Who is free, as far as it is loaded: the friends whose status the viewer
 * may see (`statuses`) and the viewer's own (`mine`). Pushed statuses reach
 * it through `patchFreeStatuses` (`applyPlansEvent`).
 */
export function useFreeBoard() {
  const query = useInfiniteQuery({
    queryKey: keys.freeFriends,
    queryFn: async ({ pageParam, signal }): Promise<FreeBoardPage> => {
      const response = await freeClient().listFreeFriends(
        { page: { limit: PAGE_SIZE, cursor: pageParam } },
        { signal },
      );
      return {
        statuses: response.statuses,
        mine: response.mine,
        nextCursor: response.page?.nextCursor ?? "",
      };
    },
    initialPageParam: "",
    getNextPageParam: nextCursorOf,
    persister: journal,
  });
  const pages = query.data?.pages;
  return {
    statuses: pages?.flatMap((page) => page.statuses),
    mine: pages?.[0]?.mine,
    paging: query,
  };
}

/** Who answered "あそぼ!" to the viewer's status. */
export function useFreeAnswers() {
  const query = useInfiniteQuery({
    queryKey: keys.freeAnswers,
    queryFn: async ({ pageParam }) => {
      const response = await freeClient().listFreeAnswers({
        page: { limit: PAGE_SIZE, cursor: pageParam },
      });
      return { answers: response.answers, nextCursor: response.page?.nextCursor ?? "" };
    },
    initialPageParam: "",
    getNextPageParam: nextCursorOf,
  });
  return { answers: query.data?.pages.flatMap((page) => page.answers), paging: query };
}

/** The friends the viewer asked to hear about when they are free, and the switch for each. */
export function useFreeAlerts() {
  const queryClient = useQueryClient();
  const query = useQuery({
    queryKey: keys.freeAlerts,
    queryFn: async () =>
      (await freeClient().listFreeAlerts({ page: { limit: 200, cursor: "" } })).users,
  });
  const set = useMutation({
    mutationFn: ({ userIds, enabled }: { userIds: string[]; enabled: boolean }) =>
      Promise.all(userIds.map((userId) => freeClient().setFreeAlert({ userId, enabled }))),
    onSettled: () => queryClient.invalidateQueries({ queryKey: keys.freeAlerts }),
    onError: showPlanError,
  });
  return { users: query.data ?? [], isPending: query.isPending, set };
}

/**
 * "あそぼ!" to a friend's status: shown as sent at once; the answer comes
 * back with a plan for the two, ready to be edited.
 */
export function useAnswerFree() {
  const queryClient = useQueryClient();
  const mark = (userId: string, answered: boolean) => {
    patchFreeStatuses(queryClient, (statuses) =>
      statuses.map((status) =>
        status.user?.id === userId ? { ...status, answeredByMe: answered } : status,
      ),
    );
    queryClient.setQueryData<plans.FreeStatus | null>(
      keys.freeStatus(userId),
      (status) => status && { ...status, answeredByMe: answered },
    );
  };
  return useMutation({
    mutationFn: ({ status, message }: { status: plans.FreeStatus; message?: string }) =>
      freeClient().answerFreeStatus({
        userId: status.user?.id ?? "",
        message: message?.trim() ?? "",
      }),
    onMutate: ({ status }) => {
      if (status.user) mark(status.user.id, true);
      return { before: status.answeredByMe };
    },
    onError: (error, { status }, context) => {
      if (status.user) mark(status.user.id, context?.before ?? false);
      showPlanError(error);
    },
  });
}
