import { router } from "expo-router";
import { Trophy } from "lucide-react-native";
import i18n from "#/lib/i18n";
import type { SettingsRow } from "#/seams/settings";

export default [
  {
    id: "quest",
    group: "features",
    order: 55,
    icon: Trophy,
    label: () => i18n.t("quest:settingsRow.title"),
    hint: () => i18n.t("quest:settingsRow.hint"),
    onPress: () => router.push("/quest/settings"),
  },
] satisfies SettingsRow[];
