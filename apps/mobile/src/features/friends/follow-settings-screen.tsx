import { useQuery, useQueryClient } from "@tanstack/react-query";
import type { social } from "@tokuly/api";
import { followKeys, followRequestCount, refreshFollows } from "@tokuly/core/friends";
import { FRIENDS_ANSWERS } from "@tokuly/core/friends/answers";
import { router } from "expo-router";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { ConfirmDialog } from "#/components/confirm";
import { SwitchRow } from "#/components/form-rows";
import { LoadFailed, Page, Row, Section, Skeleton } from "#/components/page";
import { toast } from "#/components/toast";
import { federationClient } from "#/features/federation/follow-requests";
import { asAccount } from "#/features/session/as-account";
import { errorMessage } from "#/lib/errors";
import { say } from "#/lib/say";
import { followClient } from "./data";

/** The 鍵アカウント switch and the way to the waiting requests, as `/settings/follows` of the web. */
export function FollowSettingsScreen() {
  const { t } = useTranslation("follows");
  const queryClient = useQueryClient();
  const settings = useQuery({
    queryKey: followKeys.settings,
    queryFn: () => followClient().getFollowSettings({}),
  });
  // Unread is quiet: the settings carry a count of their own.
  const waiting = useQuery(followRequestCount(followClient, federationClient));
  const [asking, setAsking] = useState(false);
  const [saving, setSaving] = useState(false);

  if (settings.isLoadingError)
    return (
      <LoadFailed
        testID="follow-settings-failed"
        namespace="follows"
        error={settings.error}
        retry={() => void settings.refetch()}
      />
    );
  if (!settings.data)
    return (
      <Page>
        <Skeleton className="h-20 w-full" />
        <Skeleton className="h-16 w-full" />
      </Page>
    );

  const locked = settings.data.settings?.locked ?? false;
  const pending = waiting.data ?? settings.data.pendingRequestCount;
  // The switch follows the server's answer: who may read the account is never shown ahead of it.
  const update = async (lock: boolean) => {
    setSaving(true);
    try {
      const answer = await asAccount(() =>
        followClient().updateFollowSettings({ settings: { locked: lock } }),
      );
      if (!answer) return;
      const now = answer.settings?.locked ?? false;
      queryClient.setQueryData<social.GetFollowSettingsResponse>(followKeys.settings, (before) =>
        before ? { ...before, settings: answer.settings } : before,
      );
      say(
        FRIENDS_ANSWERS,
        now
          ? "settings.lockedToast"
          : pending > 0
            ? "settings.approvingToast"
            : "settings.unlockedToast",
      );
      await refreshFollows(queryClient);
    } catch (error) {
      toast.error(errorMessage(error, { namespace: "follows" }));
    } finally {
      setAsking(false);
      setSaving(false);
    }
  };
  return (
    <Page testID="follow-settings-screen" refresh={() => settings.refetch()}>
      <Section title={t("settings.lockGroup")} lead={t("settings.lockLead")}>
        <SwitchRow
          testID="follow-settings-lock"
          label={t("settings.lock")}
          hint={locked ? t("settings.lockOnHint") : t("settings.lockOffHint")}
          value={locked}
          // How many an unlock lets in is asked about below: known first.
          disabled={saving || waiting.isPending}
          // Opening the account lets everyone waiting in: that is asked first.
          onChange={(next) => (!next && pending > 0 ? setAsking(true) : void update(next))}
        />
      </Section>
      <Section title={t("requests.title")}>
        <Row
          testID="follow-settings-requests"
          label={t("settings.requestsRow")}
          badge={pending}
          onPress={() => router.push("/friends/follow-requests")}
        />
      </Section>
      <ConfirmDialog
        open={asking}
        onOpenChange={setAsking}
        title={t("settings.unlockTitle")}
        description={t("settings.unlockBody", {
          count: pending,
        })}
        confirmLabel={t("settings.unlockConfirm")}
        loading={saving}
        onConfirm={() => void update(false)}
      />
    </Page>
  );
}
