import { useQueryClient } from "@tanstack/react-query";
import type { feed } from "@tokuly/api";
import { feedKeys } from "@tokuly/core/feed";
import { NOTES_ANSWERS } from "@tokuly/core/notes/answers";
import { Trash2 } from "lucide-react-native";
import { useTranslation } from "react-i18next";
import { IconButton } from "#/components/icon-button";
import { useWrite } from "#/features/session/use-write";
import { say } from "#/lib/say";
import { useTheme } from "#/lib/theme";
import { activityClient } from "./data";
import { ActivityRow } from "./row";

/** An entry of the viewer's own log, which can be taken out of it. */
export function OwnActivityRow({ activity }: { activity: feed.Activity }) {
  const { t } = useTranslation("notes");
  const { colors } = useTheme();
  const queryClient = useQueryClient();
  const deletion = useWrite({
    scope: `delete-activity-${activity.id}`,
    namespace: "notes",
    once: true,
    send: () => activityClient().deleteActivity({ activityId: activity.id }),
    done: () => {
      void queryClient.invalidateQueries({ queryKey: feedKeys.activity });
      // The counts beside the kinds follow.
      void queryClient.invalidateQueries({ queryKey: feedKeys.preferences });
      say(NOTES_ANSWERS, "activity.deleted");
    },
  });
  const remove = () =>
    deletion.ask(
      {
        title: t("activity.deleteTitle"),
        description: `${t("activity.deleteBody")}\n\n${activity.summary}`,
        confirmLabel: t("activity.deleteConfirm"),
        danger: true,
      },
      undefined,
    );
  return (
    <ActivityRow
      activity={activity}
      showAudience
      trailing={
        <IconButton
          testID={`activity-delete-${activity.id}`}
          label={t("activity.delete")}
          icon={<Trash2 size={18} color={colors["ink-faint"]} />}
          onPress={remove}
        />
      }
    />
  );
}
