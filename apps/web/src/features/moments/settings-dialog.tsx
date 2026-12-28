import { useMutation, useQueryClient } from "@tanstack/react-query";
import { moments } from "@tokuly/api";
import { MOMENT_FOR } from "@tokuly/core/audience/moments";
import { momentKeys } from "@tokuly/core/moments";
import { MOMENTS_ANSWERS } from "@tokuly/core/moments/answers";
import { toast } from "sonner";
import { AudienceField } from "#/components/audience-field";
import { Dialog } from "#/components/ui/dialog";
import { NotRead } from "#/components/ui/not-read";
import { Skeleton } from "#/components/ui/page";
import { SwitchRow } from "#/components/ui/switch";
import { useChangeSettings, useSettings } from "#/features/settings/data";
import { errorMessage } from "#/lib/errors";
import { say } from "#/lib/say";
import { useTranslation } from "#/lib/use-translation";
import { momentClient, useMomentSettings } from "./api";

/** The daily prompt on or off, and what a new moment starts with: its place, who sees it. */
export function MomentSettingsDialog({ open, onClose }: { open: boolean; onClose(): void }) {
  const { t } = useTranslation("moments");
  const queryClient = useQueryClient();
  const settings = useMomentSettings();
  const update = useMutation({
    mutationFn: (change: { prompts?: boolean; audience?: moments.MomentAudience }) =>
      momentClient().updateMomentSettings(change),
    onSuccess: ({ settings: saved }) => {
      queryClient.setQueryData(momentKeys.settings, saved);
      void queryClient.invalidateQueries({ queryKey: momentKeys.today });
      say(MOMENTS_ANSWERS, "settings.saved");
    },
    onError: (error) => toast.error(errorMessage(error)),
  });
  // One setting for everything posted, also on the privacy screen.
  const privacy = useSettings().data?.privacy;
  const change = useChangeSettings();
  const value = settings.data;
  return (
    <Dialog open={open} onOpenChange={(next) => !next && onClose()} title={t("settings.title")}>
      {!value ? (
        <NotRead
          compact
          query={settings}
          namespace="moments"
          loading={<Skeleton className="h-40" />}
        />
      ) : (
        <div className="flex flex-col gap-4">
          <SwitchRow
            label={t("settings.prompts")}
            hint={t("settings.promptsHint")}
            checked={value.prompts}
            disabled={update.isPending}
            onChange={(prompts) => update.mutate({ prompts })}
          />
          <SwitchRow
            label={t("settings.location")}
            hint={t("settings.locationHint")}
            checked={privacy?.sharePostsOnMap ?? false}
            disabled={!privacy}
            onChange={(sharePostsOnMap) => change("privacy", { sharePostsOnMap })}
          />
          <AudienceField
            what={t("settings.audienceOf")}
            offer={MOMENT_FOR}
            value={value.audience || moments.MomentAudience.FRIENDS}
            onChange={(audience) => update.mutate({ audience })}
          />
        </div>
      )}
    </Dialog>
  );
}
