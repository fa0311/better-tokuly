import { useQuery, useQueryClient } from "@tanstack/react-query";
import type { quest } from "@tokuly/api";
import { profileKeys } from "@tokuly/core/profile";
import { questKeys } from "@tokuly/core/quest";
import { useTranslation } from "react-i18next";
import { SwitchRow } from "#/components/form-rows";
import { LoadFailed, Page, Section, Skeleton } from "#/components/page";
import { toast } from "#/components/toast";
import { errorMessage } from "#/lib/errors";
import { asAccount, questClient } from "./data";

type Change = Partial<
  Pick<quest.Preferences, "showOnLeaderboards" | "showOnProfile" | "streakReminders">
>;

/**
 * Who sees the player's progress (the rankings, the profile) and whether a streak about to end
 * sends a reminder, as `/quest/settings` of the web. Each switch saves as it moves; a refusal puts
 * it back.
 */
export function QuestSettingsScreen() {
  const { t } = useTranslation("quest");
  const queryClient = useQueryClient();
  const preferences = useQuery({
    queryKey: questKeys.preferences,
    queryFn: async () => (await questClient().getPreferences({})).preferences ?? null,
  });
  const change = async (next: Change) => {
    // Only the switch that moved is laid over what is known: another one may be on its way, and
    // its answer (or refusal) can come first.
    const show = (part: Change) =>
      queryClient.setQueryData<quest.Preferences | null>(questKeys.preferences, (now) =>
        now ? { ...now, ...part } : now,
      );
    const moved = (from: quest.Preferences): Change =>
      Object.fromEntries((Object.keys(next) as (keyof Change)[]).map((key) => [key, from[key]]));
    // A read that began before the change would put the old value back.
    void queryClient.cancelQueries({ queryKey: questKeys.preferences });
    const before = queryClient.getQueryData<quest.Preferences | null>(questKeys.preferences);
    show(next);
    try {
      const answer = await asAccount(() => questClient().updatePreferences(next));
      if (!answer) return;
      if (answer.preferences) show(moved(answer.preferences));
      // What others see of the player changed: rankings and profile cards are read again.
      for (const queryKey of [
        questKeys.leaderboards,
        questKeys.season,
        questKeys.profiles,
        profileKeys.profiles,
      ])
        void queryClient.invalidateQueries({ queryKey });
    } catch (error) {
      if (before) show(moved(before));
      toast.error(errorMessage(error, { namespace: "quest" }));
    }
  };

  if (preferences.isLoadingError)
    return (
      <LoadFailed
        testID="quest-settings-failed"
        namespace="quest"
        error={preferences.error}
        retry={() => void preferences.refetch()}
      />
    );
  if (!preferences.data)
    return (
      <Page>
        <Skeleton className="h-56 w-full" />
      </Page>
    );
  const { showOnLeaderboards, showOnProfile, streakReminders } = preferences.data;
  return (
    <Page testID="quest-settings-screen">
      <Section>
        <SwitchRow
          testID="quest-settings-leaderboards"
          label={t("settings.leaderboards.label")}
          hint={t("settings.leaderboards.hint")}
          value={showOnLeaderboards}
          onChange={(value) => void change({ showOnLeaderboards: value })}
        />
        <SwitchRow
          testID="quest-settings-profile"
          label={t("settings.profile.label")}
          hint={t("settings.profile.hint")}
          value={showOnProfile}
          onChange={(value) => void change({ showOnProfile: value })}
        />
        <SwitchRow
          testID="quest-settings-reminders"
          label={t("settings.reminders.label")}
          hint={t("settings.reminders.hint")}
          value={streakReminders}
          onChange={(value) => void change({ streakReminders: value })}
        />
      </Section>
    </Page>
  );
}
