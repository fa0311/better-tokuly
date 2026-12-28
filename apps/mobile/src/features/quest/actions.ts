import { useMutation, useQueryClient } from "@tanstack/react-query";
import { quest } from "@tokuly/api";
import { profileKeys } from "@tokuly/core/profile";
import { badgesChanged, questKeys, showClaim, showcaseAfter, showReroll } from "@tokuly/core/quest";
import { QUEST_ANSWERS } from "@tokuly/core/quest/answers";
import { walletKeys } from "@tokuly/core/wallet";
import { router } from "expo-router";
import { useRef } from "react";
import { useTranslation } from "react-i18next";
import { confirm } from "#/components/confirm";
import { toast } from "#/components/toast";
import { conversationClient } from "#/features/chat/data";
import { errorMessage } from "#/lib/errors";
import { say } from "#/lib/say";
import { reveal, useLoudness } from "./celebrate";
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
  const loud = useLoudness();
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
      const { reward, bonus } = response;
      const got = { kind: "claim", mission: response.mission ?? mission, reward, bonus } as const;
      if (reveal(got, loud) !== "toast") return;
      const coins = (reward?.coins ?? 0) + (bonus?.coins ?? 0);
      const xp = (reward?.xp ?? 0) + (bonus?.xp ?? 0);
      say(
        QUEST_ANSWERS,
        "missions.claimed",
        { count: coins, coins, xp },
        { detail: Boolean(bonus) },
      );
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
    onSuccess: (response) => {
      if (!response) return;
      showReroll(queryClient, response);
      say(QUEST_ANSWERS, "missions.rerolled");
    },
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

/** Opens the direct conversation with a friend (not under an account that took over meanwhile). */
export async function chatWith(userId: string) {
  try {
    const answer = await asAccount(() => conversationClient().openDirect({ userId }));
    if (answer?.conversation) router.push(`/chat/${answer.conversation.id}`);
  } catch (error) {
    toast.error(errorMessage(error));
  }
}

const SHOWCASE = ["quest", "showcase"];

/**
 * Putting a badge on the profile (or taking it off) and wearing its title. `onShowcase` hears what
 * was saved to be shown, where the page does not show it itself.
 */
export function useBadgeChoices(onShowcase?: (keys: string[]) => void) {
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
    // Each choice is sent whole, so they go out one after the other, in the order they were made.
    mutationKey: SHOWCASE,
    scope: { id: SHOWCASE.join() },
    // What is shown now is known already: it is on screen before the server answers.
    onMutate: (keys) => {
      // The list being read again after the choice before would come without this one.
      void queryClient.cancelQueries({ queryKey: questKeys.userBadges(""), exact: true });
      queryClient.setQueryData<quest.ListUserBadgesResponse>(questKeys.userBadges(""), (data) => {
        if (!data) return data;
        const byKey = new Map(
          [...data.badges, ...data.showcase].map((badge) => [badge.key, badge]),
        );
        const showcase = keys.flatMap((key) => byKey.get(key) ?? []);
        return showcase.length === keys.length ? { ...data, showcase } : data;
      });
    },
    onSuccess: (answer, keys) => {
      if (answer) onShowcase?.(keys);
    },
    onError,
    // Read again after the last of them: an answer in between would undo the choices that follow it.
    onSettled: () => {
      if (queryClient.isMutating({ mutationKey: SHOWCASE }) === 1) changed();
    },
  });
  const title = useMutation({
    mutationFn: (key: string) =>
      asAccount((account) => account.api.service(quest.BadgeService).setTitle({ badgeKey: key })),
    onSuccess: (answer, key) => {
      changed();
      if (answer) say(QUEST_ANSWERS, key ? "badge.titleOn" : "badge.titleOff");
    },
    onError,
  });
  /** A tap on a badge that is `shown` on the profile, or is not. */
  const toggle = (badge: quest.Badge, shown: boolean) =>
    showcase.mutate(showcaseAfter(queryClient, badge, shown).map((item) => item.key));
  return { showcase, toggle, title };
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
