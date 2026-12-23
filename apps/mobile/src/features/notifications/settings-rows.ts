import { router } from "expo-router";
import type { SettingsRow } from "#/seams/settings";

export default [
  {
    id: "notifications",
    onPress: () => router.push("/settings/notifications"),
  },
] satisfies SettingsRow[];
