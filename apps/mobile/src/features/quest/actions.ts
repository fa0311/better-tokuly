import { useMutation, useQueryClient } from "@tanstack/react-query";
import { quest } from "@tokuly/api";
import { profileKeys } from "@tokuly/core/profile";
import { badgesChanged, questKeys, showClaim, showReroll } from "@tokuly/core/quest";
import { walletKeys } from "@tokuly/core/wallet";
import { useRef } from "react";
import { useTranslation } from "react-i18next";
import { confirm } from "#/components/confirm";
import { toast } from "#/components/toast";
import { errorMessage } from "#/lib/errors";
import { asAccount } from "./data";

const NS = { namespace: "quest" } as const;

/**
 * Collecting a mission's reward. A mission is sent once while its claim is
 * on its way, however often it is tapped (the server would not grant twice
 * either, but a second request is never made). The coins shown afterwards
 * are the wallet's, read again — never added up here — also when the claim
 * failed, since a lost answer does not mean a refused claim.
 */
export function useClaim() {
  const { t } = useTranslation("quest");
  const queryClient = useQueryClient();
  const sending = useSending();
  const claim = useMutation({
    mutationFn: (mission: quest.Mission) =>
      asAccount((account) =>
        account.api.service(quest.MissionService).claimMission({ missionId: mission.id }),
      ),
    onSuccess: (response, mission) => {
      if (!response) return;
      showClaim(queryClient, response, mission);
      void queryClient.invalidateQueries({ queryKey: walletKeys.balance });
      if (!response.granted) return;
      const coins = (response.reward?.coins ?? 0) + (response.bonus?.coins ?? 0);
      const xp = (response.reward?.xp ?? 0) + (response.bonus?.xp ?? 0);
      toast.success(t("celebrate.claim.eyebrow"), {
        description: [
          t("missions.claimed", { coins, xp }),
          response.bonus ? t("celebrate.claim.bonus") : "",
        ]
          .filter(Boolean)
          .join("\n"),
      });
    },
    onError: (error) => {
      toast.error(errorMessage(error, NS));
      // The claim may have gone through with only its answer lost (the app
      // went to the background, the connection dropped): whatever it changed
      // is read again from the server.
      void queryClient.invalidateQueries({ queryKey: questKeys.missions });
      void queryClient.invalidateQueries({ queryKey: questKeys.progress });
      void queryClient.invalidateQueries({ queryKey: walletKeys.balance });
    },
    onSettled: (_answer, _error, mission) => sending.done(mission),
  });
  return {
    claim: (mission: quest.Mission) => {
      if (sending.start(mission)) claim.mutate(mission);
    },
    /** The mission whose claim is on its way, if any. */
    claiming: claim.isPending ? claim.variables?.id : undefined,
  };
}

/**
 * Swapping a mission for another one (once a day), after asking. Like a
 * claim, it is sent once while on its way, however often it is confirmed
 * (two taps on the button open two questions).
 */
export function useReroll() {
  const { t } = useTranslation("quest");
  const queryClient = useQueryClient();
  const sending = useSending();
  const reroll = useMutation({
    mutationFn: (mission: quest.Mission) =>
      asAccount((account) =>
        account.api.service(quest.MissionService).rerollMission({ missionId: mission.id }),
      ),
    onSuccess: (response) => response && showReroll(queryClient, response),
    onError: (error) => {
      toast.error(errorMessage(error, NS));
      void queryClient.invalidateQueries({ queryKey: questKeys.missions });
    },
    onSettled: (_answer, _error, mission) => sending.done(mission),
  });
  return {
    ask: (mission: quest.Mission) =>
      void confirm({
        title: t("missions.rerollConfirm.title"),
        description: t("missions.rerollConfirm.body"),
        confirmLabel: t("missions.rerollConfirm.action"),
        onConfirm: () => {
          if (sending.start(mission)) reroll.mutate(mission);
        },
      }),
    rerolling: reroll.isPending ? reroll.variables?.id : undefined,
  };
}

/** How many badges a showcase holds. */
export const SHOWCASE_SIZE = 5;

/** Putting a badge on the profile (or taking it off) and wearing its title. */
export function useBadgeChoices() {
  const queryClient = useQueryClient();
  const changed = () => {
    badgesChanged(queryClient);
    void queryClient.invalidateQueries({ queryKey: profileKeys.profiles });
  };
  const onError = (error: unknown) => toast.error(errorMessage(error, NS));
  const showcase = useMutation({
    mutationFn: (keys: string[]) =>
      asAccount((account) =>
        account.api.service(quest.BadgeService).setShowcase({ badgeKeys: keys }),
      ),
    // A new order of the badges already shown shows at once; adding one waits for the answer.
    onMutate: (keys) =>
      queryClient.setQueryData<{ showcase: quest.Badge[] }>(questKeys.userBadges(""), (data) => {
        if (!data) return data;
        const byKey = new Map(data.showcase.map((badge) => [badge.key, badge]));
        const showcase = keys.flatMap((key) => byKey.get(key) ?? []);
        return showcase.length === keys.length ? { ...data, showcase } : data;
      }),
    onSuccess: changed,
    onError: (error) => {
      changed();
      onError(error);
    },
  });
  const title = useMutation({
    mutationFn: (key: string) =>
      asAccount((account) => account.api.service(quest.BadgeService).setTitle({ badgeKey: key })),
    onSuccess: changed,
    onError,
  });
  return { showcase, title };
}

/** The missions with a request on its way: `start` is false for one already sent. */
function useSending() {
  const missions = useRef(new Set<string>()).current;
  return {
    start(mission: quest.Mission): boolean {
      if (missions.has(mission.id)) return false;
      missions.add(mission.id);
      return true;
    },
    done: (mission: quest.Mission) => missions.delete(mission.id),
  };
}
