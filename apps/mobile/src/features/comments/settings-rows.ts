import { router } from "expo-router";
import { useTranslation } from "react-i18next";
import type { SettingsRow } from "#/seams/settings";
import { useHeldCount } from "./moderation";

export default [
  {
    id: "comments",
    useAttention: () => {
      const { t } = useTranslation("comments");
      const held = useHeldCount().data ?? 0;
      return held > 0 ? t("settingsRow.held", { count: held }) : undefined;
    },
    onPress: () => router.push("/settings/comments"),
  },
] satisfies SettingsRow[];
