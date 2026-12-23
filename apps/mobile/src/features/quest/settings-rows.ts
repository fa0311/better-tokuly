import { router } from "expo-router";
import type { SettingsRow } from "#/seams/settings";

export default [
  {
    id: "quest",
    onPress: () => router.push("/quest/settings"),
  },
] satisfies SettingsRow[];
