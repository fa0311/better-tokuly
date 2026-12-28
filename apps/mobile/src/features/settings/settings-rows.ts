import { router } from "expo-router";
import { useTranslation } from "react-i18next";
import { useMe } from "#/features/session/store";
import { openLegal } from "#/lib/legal";
import type { SettingsRow } from "#/seams/settings";

export default [
  {
    id: "profile",
    onPress: () => router.push("/settings/profile"),
  },
  {
    id: "account",
    useAttention: () => {
      const { t } = useTranslation("settings");
      const me = useMe();
      return me?.email && !me.emailVerified ? t("home.attention.emailUnverified") : undefined;
    },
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
  { id: "birthdate", onPress: () => router.push("/settings/birthdate") },
  { id: "security-log", onPress: () => router.push("/settings/security-log") },
  { id: "device-login", onPress: () => router.push("/settings/device-login") },
  { id: "blocked", onPress: () => router.push("/settings/blocked") },
  {
    id: "appearance",
    onPress: () => router.push("/settings/appearance"),
  },
  {
    id: "data",
    useAttention: () => {
      const { t } = useTranslation("settings");
      return useMe()?.deletionScheduledAt ? t("home.attention.deletionScheduled") : undefined;
    },
    onPress: () => router.push("/settings/data"),
  },
  {
    id: "dev-authorized",
    onPress: () => router.push("/settings/connected-apps"),
  },
  // The operator's documents: their pages open in the in-app browser.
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
