import { router } from "expo-router";
import { MessageSquareText } from "lucide-react-native";
import { useTranslation } from "react-i18next";
import i18n from "#/lib/i18n";
import type { SettingsRow } from "#/seams/settings";
import { useHeldCount } from "./moderation";

export default [
  {
    id: "comments",
    group: "privacy",
    order: 45,
    icon: MessageSquareText,
    label: () => i18n.t("comments:settingsRow.title"),
    hint: () => i18n.t("comments:settingsRow.hint"),
    useAttention: () => {
      const { t } = useTranslation("comments");
      const held = useHeldCount().data ?? 0;
      return held > 0 ? t("settingsRow.held", { count: held }) : undefined;
    },
    onPress: () => router.push("/settings/comments"),
  },
] satisfies SettingsRow[];
