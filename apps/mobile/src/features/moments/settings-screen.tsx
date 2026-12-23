import { useQuery, useQueryClient } from "@tanstack/react-query";
import { moments } from "@tokuly/api";
import { momentKeys, momentQueries } from "@tokuly/core/moments";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { SelectField, SwitchRow } from "#/components/form-rows";
import { LoadFailed, Page, Section, Spinner } from "#/components/page";
import { toast } from "#/components/toast";
import { asAccount } from "#/features/session/as-account";
import { useChangeSettings, useSettings } from "#/features/settings/data";
import { errorMessage } from "#/lib/errors";
import { momentClient } from "./data";

type Audience = "friends" | "close";
type Change = { prompts?: boolean; audience?: moments.MomentAudience };

/**
 * The daily prompt on or off, and what a new moment starts with: its place and
 * who sees it. As the web's settings dialog; every control saves the moment it
 * changes.
 */
export function MomentSettingsScreen() {
  const { t } = useTranslation("moments");
  const queryClient = useQueryClient();
  const settings = useQuery(momentQueries.settings(momentClient));
  const [saving, setSaving] = useState(false);

  const save = async (change: Change) => {
    if (saving) return;
    setSaving(true);
    try {
      const answer = await asAccount((account) =>
        account.api.service(moments.MomentService).updateMomentSettings(change),
      );
      // Another account took over: its settings are not these.
      if (!answer) return;
      queryClient.setQueryData(momentKeys.settings, answer.settings);
      void queryClient.invalidateQueries({ queryKey: momentKeys.today });
      toast.success(t("settings.saved"));
    } catch (error) {
      toast.error(errorMessage(error, { namespace: "moments" }));
    } finally {
      setSaving(false);
    }
  };

  // One setting for everything posted, also on the privacy screen.
  const privacy = useSettings().data?.privacy;
  const change = useChangeSettings();
  const value = settings.data;
  if (!value) {
    return (
      <Page testID="moment-settings">
        {settings.isError ? (
          <LoadFailed
            error={settings.error}
            retry={() => void settings.refetch()}
            namespace="moments"
          />
        ) : (
          <Spinner />
        )}
      </Page>
    );
  }
  return (
    <Page testID="moment-settings">
      <Section>
        <SwitchRow
          testID="moment-settings-prompts"
          label={t("settings.prompts")}
          hint={t("settings.promptsHint")}
          value={value.prompts}
          disabled={saving}
          onChange={(prompts) => void save({ prompts })}
        />
        <SwitchRow
          testID="moment-settings-location"
          label={t("settings.location")}
          hint={t("settings.locationHint")}
          value={privacy?.sharePostsOnMap ?? false}
          disabled={!privacy}
          onChange={(sharePostsOnMap) => change("privacy", { sharePostsOnMap })}
        />
        <SelectField<Audience>
          testID="moment-settings-audience"
          label={t("settings.audience")}
          value={value.audience === moments.MomentAudience.CLOSE_FRIENDS ? "close" : "friends"}
          options={[
            { value: "friends", label: t("camera.friends") },
            { value: "close", label: t("camera.closeFriends") },
          ]}
          onChange={(next) =>
            void save({
              audience:
                next === "close"
                  ? moments.MomentAudience.CLOSE_FRIENDS
                  : moments.MomentAudience.FRIENDS,
            })
          }
        />
      </Section>
    </Page>
  );
}
