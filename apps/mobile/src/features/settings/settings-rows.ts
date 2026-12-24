import { router } from "expo-router";
import { openLegal } from "#/lib/legal";
import type { SettingsRow } from "#/seams/settings";

export default [
  {
    id: "profile",
    onPress: () => router.push("/settings/profile"),
  },
  {
    id: "account",
    onPress: () => router.push("/settings/account"),
  },
  {
    id: "privacy",
    onPress: () => router.push("/settings/privacy"),
  },
  {
    id: "security",
    onPress: () => router.push("/settings/security"),
  },
  // Opened from inside the pages above; the search opens them at once.
  { id: "birthdate", unlisted: true, onPress: () => router.push("/settings/birthdate") },
  { id: "security-log", unlisted: true, onPress: () => router.push("/settings/security-log") },
  { id: "device-login", unlisted: true, onPress: () => router.push("/settings/device-login") },
  { id: "blocked", unlisted: true, onPress: () => router.push("/settings/blocked") },
  {
    id: "appearance",
    onPress: () => router.push("/settings/appearance"),
  },
  {
    id: "data",
    onPress: () => router.push("/settings/data"),
  },
  // The operator's documents, as the web's settings end with them: their pages open in the in-app browser.
  {
    id: "terms",
    onPress: () => openLegal("terms"),
  },
  {
    id: "privacyPolicy",
    onPress: () => openLegal("privacyPolicy"),
  },
  {
    id: "rules",
    onPress: () => openLegal("rules"),
  },
  {
    id: "licenses",
    onPress: () => router.push("/licenses"),
  },
  {
    id: "connections",
    onPress: () => router.push("/settings/connections"),
  },
] satisfies SettingsRow[];
