import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { plans } from "@tokuly/api";
import { answerFree, planQueries } from "@tokuly/core/plans";
import { toast } from "sonner";
import { errorMessage } from "#/lib/errors";
import { freeClient, keys } from "../api";

const refused = (error: unknown) => toast.error(errorMessage(error, { namespace: "plans" }));

/** "あそぼ！" to a friend's status (`answerFree`). */
export function useAnswerFree() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (answer: { status: plans.FreeStatus; message?: string }) =>
      answerFree(queryClient, freeClient(), answer),
    onError: refused,
  });
}

/** The friends the person asked to be told about, and switching one on or off. */
export function useFreeAlerts() {
  const queryClient = useQueryClient();
  const query = useQuery(planQueries.freeAlerts(freeClient));
  const set = useMutation({
    mutationFn: ({ userIds, enabled }: { userIds: string[]; enabled: boolean }) =>
      Promise.all(userIds.map((userId) => freeClient().setFreeAlert({ userId, enabled }))),
    onSettled: () => queryClient.invalidateQueries({ queryKey: keys.freeAlerts }),
    onError: refused,
  });
  return { users: query.data ?? [], query, set };
}
