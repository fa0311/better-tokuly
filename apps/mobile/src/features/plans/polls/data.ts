import { useInfiniteQuery, useQuery } from "@tanstack/react-query";
import { plans } from "@tokuly/api";
import { planKeys as keys } from "@tokuly/core/plans";
import { api } from "#/lib/api";

export const pollClient = () => api().service(plans.PollService);

const PAGE_SIZE = 30;

/** The polls the viewer created or takes part in, open ones first. */
export function usePollList() {
  const query = useInfiniteQuery({
    queryKey: keys.polls,
    queryFn: async ({ pageParam, signal }) => {
      const response = await pollClient().listPolls(
        { page: { limit: PAGE_SIZE, cursor: pageParam } },
        { signal },
      );
      return { polls: response.polls, nextCursor: response.page?.nextCursor ?? "" };
    },
    initialPageParam: "",
    getNextPageParam: (page: { nextCursor: string }) => page.nextCursor || undefined,
  });
  return { polls: query.data?.pages.flatMap((page) => page.polls), paging: query };
}

/** One poll, by its ID or the short ID of its link; `null` when it has none. */
export function usePoll(pollId: string) {
  return useQuery({
    queryKey: keys.poll(pollId),
    queryFn: async ({ signal }) =>
      (await pollClient().getPoll({ pollId }, { signal })).poll ?? null,
    enabled: pollId !== "",
  });
}
