import { router } from "expo-router";
import type { SettingsRow } from "#/seams/settings";

export default [
  {
    id: "accounts",
    onPress: () => router.push("/accounts"),
  },
  {
    id: "server",
    onPress: () => router.push("/settings/server"),
  },
] satisfies SettingsRow[];
