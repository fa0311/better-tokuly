import { router } from "expo-router";
import type { SettingsRow } from "#/seams/settings";

export default [
  {
    id: "reactions",
    onPress: () => router.push("/settings/reactions"),
  },
] satisfies SettingsRow[];
