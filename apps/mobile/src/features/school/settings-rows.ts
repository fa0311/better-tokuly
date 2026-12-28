import { router } from "expo-router";
import type { SettingsRow } from "#/seams/settings";

export default [
  {
    id: "school",
    onPress: () => router.push("/school/settings"),
  },
] satisfies SettingsRow[];
