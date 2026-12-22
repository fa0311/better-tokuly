import { router } from "expo-router";
import { Bot } from "lucide-react-native";
import i18n from "#/lib/i18n";
import type { SettingsRow } from "#/seams/settings";

export default [
  {
    id: "chat-ai",
    group: "features",
    order: 47,
    icon: Bot,
    label: () => i18n.t("chat:aiSettings.rowTitle"),
    hint: () => i18n.t("chat:aiSettings.rowHint"),
    onPress: () => router.push("/settings/chat-ai"),
  },
] satisfies SettingsRow[];
