import { router } from "expo-router";
import { Lock } from "lucide-react-native";
import { useTranslation } from "react-i18next";
import i18n from "#/lib/i18n";
import type { SettingsRow } from "#/seams/settings";
import { useFollowRequestCount } from "./follow-requests";

export default [
  {
    id: "follows",
    group: "privacy",
    order: 42,
    icon: Lock,
    label: () => i18n.t("follows:settingsRow.title"),
    hint: () => i18n.t("follows:settingsRow.hint"),
    useAttention: () => {
      const { t } = useTranslation("follows");
      const waiting = useFollowRequestCount();
      return waiting > 0 ? t("settingsRow.waiting", { count: waiting }) : undefined;
    },
    onPress: () => router.push("/settings/follows"),
  },
] satisfies SettingsRow[];
