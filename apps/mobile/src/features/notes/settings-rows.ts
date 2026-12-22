import { router } from "expo-router";
import { VolumeX } from "lucide-react-native";
import i18n from "#/lib/i18n";
import type { SettingsRow } from "#/seams/settings";

export default [
  {
    id: "notes-mutes",
    group: "privacy",
    order: 44,
    icon: VolumeX,
    label: () => i18n.t("notes:mutes.settingsTitle"),
    hint: () => i18n.t("notes:mutes.settingsHint"),
    onPress: () => router.push("/settings/notes"),
  },
] satisfies SettingsRow[];
