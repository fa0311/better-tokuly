import { router } from "expo-router";
import type { SettingsRow } from "#/seams/settings";

export default [
  {
    id: "notes-mutes",
    onPress: () => router.push("/settings/notes"),
  },
] satisfies SettingsRow[];
