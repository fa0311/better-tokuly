import { useQueryClient } from "@tanstack/react-query";
import type { feed } from "@tokuly/api";
import { feedKeys } from "@tokuly/core/feed";
import { NOTES_ANSWERS } from "@tokuly/core/notes/answers";
import { Trash2 } from "lucide-react-native";
import { useTranslation } from "react-i18next";
import { confirm } from "#/components/confirm";
import { IconButton } from "#/components/icon-button";
import { toast } from "#/components/toast";
import { currentAccount } from "#/features/session/account";
import { asAccount } from "#/features/session/as-account";
import { errorMessage } from "#/lib/errors";
import { say } from "#/lib/say";
import { useTheme } from "#/lib/theme";
import { activityClient } from "./data";
import { ActivityRow } from "./row";

/** An entry of the viewer's own log, which can be taken out of it. */
export function OwnActivityRow({ activity }: { activity: feed.Activity }) {
  const { t } = useTranslation("notes");
  const { colors } = useTheme();
  const queryClient = useQueryClient();
  const remove = async () => {
    const owner = currentAccount();
    const yes = await confirm({
      title: t("activity.deleteTitle"),
      description: `${t("activity.deleteBody")}\n\n${activity.summary}`,
      confirmLabel: t("activity.deleteConfirm"),
      danger: true,
    });
    if (!yes) return;
    try {
      const done = await asAccount(
        () => activityClient().deleteActivity({ activityId: activity.id }),
        owner,
      );
      if (!done) return;
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: feedKeys.activity }),
        // The counts beside the kinds follow.
        queryClient.invalidateQueries({ queryKey: feedKeys.preferences }),
      ]);
      say(NOTES_ANSWERS, "activity.deleted");
    } catch (error) {
      toast.error(errorMessage(error, { namespace: "notes" }));
    }
  };
  return (
    <ActivityRow
      activity={activity}
      showAudience
      trailing={
        <IconButton
          testID={`activity-delete-${activity.id}`}
          label={t("activity.delete")}
          icon={<Trash2 size={18} color={colors["ink-faint"]} />}
          onPress={() => void remove()}
        />
      }
    />
  );
}
