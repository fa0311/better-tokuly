import { router } from "expo-router";
import { useTranslation } from "react-i18next";
import type { SettingsRow } from "#/seams/settings";
import { useFollowRequestCount } from "./follow-requests";

export default [
  {
    id: "follows",
    useAttention: () => {
      const { t } = useTranslation("follows");
      const waiting = useFollowRequestCount();
      return waiting > 0 ? t("settingsRow.waiting", { count: waiting }) : undefined;
    },
    onPress: () => router.push("/settings/follows"),
  },
] satisfies SettingsRow[];
