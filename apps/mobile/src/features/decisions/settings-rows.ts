import { router } from "expo-router";
import type { SettingsRow } from "#/seams/settings";

export default [
  { id: "decisions", onPress: () => router.push("/decisions") },
] satisfies SettingsRow[];
