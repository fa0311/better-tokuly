import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { quest } from "@tokuly/api";
import { profileKeys } from "@tokuly/core/profile";
import { questKeys } from "@tokuly/core/quest";
import { toast } from "sonner";
import { Card } from "#/components/ui/card";
import { NotRead, notRead } from "#/components/ui/not-read";
import { Page, Skeleton } from "#/components/ui/page";
import { SwitchRow } from "#/components/ui/switch";
import { errorMessage } from "#/lib/errors";
import { useTranslation } from "#/lib/use-translation";
import { questClient } from "./api";

type Change = Partial<
  Pick<quest.Preferences, "showOnLeaderboards" | "showOnProfile" | "streakReminders">
>;

/**
 * `/quest/settings`: who sees the player's progress (rankings, the profile)
 * and whether a streak that is about to end sends a reminder.
 */
export function QuestSettingsScreen() {
  const { t } = useTranslation("quest");
  const queryClient = useQueryClient();
  const query = useQuery({
    queryKey: questKeys.preferences,
    queryFn: async () => (await questClient().getPreferences({})).preferences,
  });
  const data = query.data;

  /** Lays only the switches of `change` over what is known: another one may be on its way. */
  const show = (change: Change) =>
    queryClient.setQueryData<quest.Preferences>(
      questKeys.preferences,
      (now) => now && { ...now, ...change },
    );
  const update = useMutation({
    mutationFn: (change: Change) => questClient().updatePreferences(change),
    // The switch moves at once; the server's answer (or the old value, on failure) settles it, and
    // no other one: their answers may come in any order.
    onMutate: (change) => {
      // A read that began before the change would put the old value back.
      void queryClient.cancelQueries({ queryKey: questKeys.preferences });
      const before = queryClient.getQueryData<quest.Preferences>(questKeys.preferences);
      show(change);
      return before && picked(before, change);
    },
    onSuccess: ({ preferences }, change) => {
      if (preferences) show(picked(preferences, change));
      // What others see of the player changed: rankings and profile cards are read again.
      void queryClient.invalidateQueries({ queryKey: questKeys.leaderboards });
      void queryClient.invalidateQueries({ queryKey: questKeys.season });
      void queryClient.invalidateQueries({ queryKey: questKeys.profiles });
      void queryClient.invalidateQueries({ queryKey: profileKeys.profiles });
    },
    onError: (error, _, before) => {
      if (before) show(before);
      toast.error(errorMessage(error, { namespace: "quest" }));
    },
  });

  return (
    <Page title={t("settings.title")} back="/quest">
      {notRead(query) || !data ? (
        <NotRead query={query} namespace="quest" loading={<Skeleton className="h-56" />} />
      ) : (
        <Card className="p-2">
          <SwitchRow
            label={t("settings.leaderboards.label")}
            hint={t("settings.leaderboards.hint")}
            checked={data.showOnLeaderboards}
            onChange={(showOnLeaderboards) => update.mutate({ showOnLeaderboards })}
          />
          <SwitchRow
            label={t("settings.profile.label")}
            hint={t("settings.profile.hint")}
            checked={data.showOnProfile}
            onChange={(showOnProfile) => update.mutate({ showOnProfile })}
          />
          <SwitchRow
            label={t("settings.reminders.label")}
            hint={t("settings.reminders.hint")}
            checked={data.streakReminders}
            onChange={(streakReminders) => update.mutate({ streakReminders })}
          />
        </Card>
      )}
    </Page>
  );
}

/** The switches of `change` as `from` has them. */
function picked(from: quest.Preferences, change: Change): Change {
  return Object.fromEntries(
    (Object.keys(change) as (keyof Change)[]).map((key) => [key, from[key]]),
  );
}
