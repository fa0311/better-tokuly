import { router } from "expo-router";
import type { SettingsRow } from "#/seams/settings";

export default [
  {
    id: "ask",
    onPress: () => router.push("/ask/settings"),
  },
] satisfies SettingsRow[];
