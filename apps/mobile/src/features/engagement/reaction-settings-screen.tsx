import { useQuery, useQueryClient } from "@tanstack/react-query";
import type { engagement } from "@tokuly/api";
import { engagementKeys } from "@tokuly/core/engagement";
import { useTranslation } from "react-i18next";
import { SwitchRow } from "#/components/form-rows";
import { LoadFailed, Page, Section, Skeleton } from "#/components/page";
import { toast } from "#/components/toast";
import { asAccount } from "#/features/session/as-account";
import { errorMessage } from "#/lib/errors";
import { reactionClient } from "./data";

type Choices = Pick<engagement.ReactionSettings, "customEmoji" | "sensitiveEmoji">;

/**
 * What people may react with on the account's own content: custom emoji at all, and those marked
 * sensitive. Each switch saves as it moves; a refusal puts it back.
 */
export function ReactionSettingsScreen() {
  const { t } = useTranslation("engagement");
  const queryClient = useQueryClient();
  const settings = useQuery({
    queryKey: engagementKeys.reactionSettings,
    queryFn: async () => (await reactionClient().getReactionSettings({})).settings ?? null,
  });
  const change = async (next: Choices) => {
    const key = engagementKeys.reactionSettings;
    const before = queryClient.getQueryData<engagement.ReactionSettings>(key);
    if (before) queryClient.setQueryData(key, { ...before, ...next });
    try {
      const saved = await asAccount(() =>
        reactionClient().updateReactionSettings({ settings: next }),
      );
      if (!saved) return;
      queryClient.setQueryData(key, saved.settings);
      // Rules of the account's own content follow.
      void queryClient.invalidateQueries({ queryKey: engagementKeys.subjects });
    } catch (error) {
      queryClient.setQueryData(key, before);
      toast.error(errorMessage(error, { namespace: "engagement" }));
    }
  };

  if (settings.isLoadingError)
    return (
      <LoadFailed
        testID="reaction-settings-failed"
        namespace="engagement"
        error={settings.error}
        retry={() => void settings.refetch()}
      />
    );
  if (!settings.data)
    return (
      <Page>
        <Skeleton className="h-36 w-full" />
      </Page>
    );
  const { customEmoji, sensitiveEmoji } = settings.data;
  return (
    <Page testID="reaction-settings-screen">
      <Section lead={t("reactionSettings.lead")}>
        <SwitchRow
          testID="reaction-settings-custom"
          label={t("reactionSettings.custom")}
          hint={t("reactionSettings.customHint")}
          value={customEmoji}
          onChange={(value) => void change({ customEmoji: value, sensitiveEmoji })}
        />
        <SwitchRow
          testID="reaction-settings-sensitive"
          label={t("reactionSettings.sensitive")}
          hint={t("reactionSettings.sensitiveHint")}
          value={customEmoji && sensitiveEmoji}
          disabled={!customEmoji}
          onChange={(value) => void change({ customEmoji, sensitiveEmoji: value })}
        />
      </Section>
    </Page>
  );
}
