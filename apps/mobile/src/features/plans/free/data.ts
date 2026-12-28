import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { type common, fromDate, plans, toDate } from "@tokuly/api";
import {
  answerFreeStatus,
  type FreeBoardPage,
  freeClock,
  patchFreeStatuses,
  planKeys,
  RememberedFreeAudience,
  rememberedFreeAudienceText,
} from "@tokuly/core/plans";
import { PLANS_ANSWERS } from "@tokuly/core/plans/answers";
import { parseJson } from "@tokuly/core/stored";
import { useTranslation } from "react-i18next";
import { currentAccount, ensureActive } from "#/features/session/account";
import { readKeptFreeAudience, writeKeptFreeAudience } from "#/features/session/kept";
import { say } from "#/lib/say";
import { positionSoon } from "#/platform/location";
import { permissionState } from "#/platform/permissions";
import { asFreeViewer, showPlanError } from "../actions";
import { freeClient, usePlanZone } from "../data";

/** Who is free (ひま) among the friends, and the viewer's own status, kept current by plans events. */
export function useFreeBoard() {
  const query = useInfiniteQuery({
    queryKey: planKeys.freeFriends,
    queryFn: async ({ pageParam }): Promise<FreeBoardPage> => {
      const response = await freeClient().listFreeFriends({
        page: { limit: 50, cursor: pageParam },
      });
      return {
        statuses: response.statuses,
        mine: response.mine,
        nextCursor: response.page?.nextCursor ?? "",
      };
    },
    initialPageParam: "",
    getNextPageParam: (last) => last.nextCursor || undefined,
  });
  const pages = query.data?.pages;
  return {
    statuses: pages?.flatMap((page) => page.statuses) ?? [],
    mine: pages?.[0]?.mine,
    isPending: query.isPending,
    paging: query,
  };
}

/** Who answered "あそぼ！" to the viewer's status, newest first. */
export function useFreeAnswers() {
  return useInfiniteQuery({
    queryKey: planKeys.freeAnswers,
    queryFn: async ({ pageParam }) => {
      const response = await freeClient().listFreeAnswers({
        page: { limit: 50, cursor: pageParam },
      });
      return { answers: response.answers, nextCursor: response.page?.nextCursor ?? "" };
    },
    initialPageParam: "",
    getNextPageParam: (last) => last.nextCursor || undefined,
  });
}

export interface FreeChoice {
  window: plans.FreeWindow;
  /** For a window of the person's own. */
  from?: Date;
  until?: Date;
  note: string;
  areaName: string;
  /** The rough area the phone is in goes along (the server rounds it to about 1 km). */
  withArea: boolean;
  audience: plans.FreeAudience;
  chosen: common.UserSummary[];
}

/** The position to share, when switched on and still allowed; the status goes out without it otherwise. */
async function roughPosition() {
  if ((await permissionState("location")) !== "granted") return undefined;
  const position = await positionSoon(5_000, 300_000);
  return position ? { lat: position.lat, lng: position.lng } : undefined;
}

/**
 * Says ひま (or changes it): the board shows it at once, and the audience is kept for next time. A
 * refusal is the form's to say.
 */
export function useSetFree() {
  const { i18n } = useTranslation("plans");
  const zone = usePlanZone();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (choice: FreeChoice) => {
      const account = currentAccount();
      const chosen = choice.audience === plans.FreeAudience.CHOSEN ? choice.chosen : [];
      let area: Awaited<ReturnType<typeof roughPosition>>;
      const answer = await answerFreeStatus(
        queryClient,
        // The position can take seconds: looked up inside, the status stays the account's that tapped.
        asFreeViewer(async (service) => {
          if (choice.withArea) {
            area = await roughPosition();
            // Someone else took over meanwhile: where the phone is now is not told for them.
            if (account) ensureActive(account);
          }
          return service.setFreeStatus({
            window: choice.window,
            startsAt: choice.from && fromDate(choice.from),
            endsAt: choice.until && fromDate(choice.until),
            note: choice.note.trim(),
            area,
            areaName: choice.areaName.trim(),
            audience: choice.audience,
            chosenUserIds: chosen.map((user) => user.id),
          });
        }),
        (answer) => answer?.status,
      );
      if (!answer) return;
      if (account)
        writeKeptFreeAudience(
          account.sessionId,
          rememberedFreeAudienceText(choice.audience, chosen),
        );
      const end = toDate(answer.status?.endsAt);
      say(
        PLANS_ANSWERS,
        "free.published",
        {},
        { detail: end ? { time: freeClock(i18n, end, zone, Date.now()) } : false },
      );
      if (choice.withArea && !area) say(PLANS_ANSWERS, "places:editor.noPosition");
    },
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: planKeys.free }),
  });
}

/** Whom the account in use showed its last ひま to; the friends, when nothing is kept. */
export async function rememberedAudience(): Promise<{
  audience: plans.FreeAudience;
  chosenIds: string[];
}> {
  const account = currentAccount();
  const text = account && (await readKeptFreeAudience(account.sessionId));
  return (
    parseJson(RememberedFreeAudience, text) ?? {
      audience: plans.FreeAudience.FRIENDS,
      chosenIds: [],
    }
  );
}

/** Ends the viewer's ひま before its time. */
export function useEndFree() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async () => {
      const answer = await answerFreeStatus(
        queryClient,
        asFreeViewer((service) => service.clearFreeStatus({})),
        () => undefined,
      );
      if (answer) say(PLANS_ANSWERS, "free.ended");
    },
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: planKeys.free }),
    onError: showPlanError,
  });
}

/**
 * "あそぼ！" to a friend's status, with a few words or none. The face shows it as sent at once;
 * the answer comes back with a plan for the two, ready to be edited.
 */
export function useAnswerFree() {
  const queryClient = useQueryClient();
  const mark = (userId: string, answered: boolean) => {
    patchFreeStatuses(queryClient, (statuses) =>
      statuses.map((status) =>
        status.user?.id === userId ? { ...status, answeredByMe: answered } : status,
      ),
    );
    // The same status as a profile shows it.
    queryClient.setQueryData<plans.FreeStatus | null>(
      planKeys.freeStatus(userId),
      (status) => status && { ...status, answeredByMe: answered },
    );
  };
  return useMutation({
    mutationFn: ({ status, message = "" }: { status: plans.FreeStatus; message?: string }) =>
      asFreeViewer((service) =>
        service.answerFreeStatus({ userId: status.user?.id ?? "", message: message.trim() }),
      ),
    onMutate: ({ status }) => {
      if (status.user) mark(status.user.id, true);
      return { before: status.answeredByMe };
    },
    onError: (error, { status }, context) => {
      if (status.user) mark(status.user.id, context?.before ?? false);
      showPlanError(error);
      // A status that is gone should leave the strip.
      void queryClient.invalidateQueries({ queryKey: planKeys.freeFriends });
      void queryClient.invalidateQueries({ queryKey: planKeys.freeStatuses });
    },
  });
}

/** The friends the viewer asked to be told about, and switching one on or off. */
export function useFreeAlerts() {
  const queryClient = useQueryClient();
  const query = useQuery({
    queryKey: planKeys.freeAlerts,
    queryFn: async () =>
      (await freeClient().listFreeAlerts({ page: { limit: 200, cursor: "" } })).users,
  });
  const set = useMutation({
    mutationFn: ({ userIds, enabled }: { userIds: string[]; enabled: boolean }) =>
      asFreeViewer((service) =>
        Promise.all(userIds.map((userId) => service.setFreeAlert({ userId, enabled }))),
      ),
    onError: showPlanError,
    onSettled: () => queryClient.invalidateQueries({ queryKey: planKeys.freeAlerts }),
  });
  return { users: query.data ?? [], query, set };
}
