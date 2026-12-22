import { router } from "expo-router";
import { SmilePlus } from "lucide-react-native";
import i18n from "#/lib/i18n";
import type { SettingsRow } from "#/seams/settings";

export default [
  {
    id: "reactions",
    group: "appearance",
    order: 46,
    icon: SmilePlus,
    label: () => i18n.t("engagement:reactionSettings.rowTitle"),
    hint: () => i18n.t("engagement:reactionSettings.rowHint"),
    onPress: () => router.push("/settings/reactions"),
  },
] satisfies SettingsRow[];
