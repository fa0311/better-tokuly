import { router } from "expo-router";
import type { SettingsRow } from "#/seams/settings";

export default [
  {
    id: "chat-ai",
    onPress: () => router.push("/settings/chat-ai"),
  },
] satisfies SettingsRow[];
