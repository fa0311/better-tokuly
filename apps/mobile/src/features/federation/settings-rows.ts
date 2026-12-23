import { router } from "expo-router";
import type { SettingsRow } from "#/seams/settings";

export default [
  {
    id: "federation",
    onPress: () => router.push("/settings/federation"),
  },
] satisfies SettingsRow[];
