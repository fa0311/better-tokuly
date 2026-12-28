import { useTranslation } from "#/lib/use-translation";
import type { SettingsSection } from "#/seams/settings";
import { useMe } from "#/stores/session";

/**
 * The sections the settings feature owns. Pages of other features (notifications,
 * comments, "use as an app") add their own row from their `settings-section.ts`.
 */
export default [
  {
    id: "profile",
    to: "/settings/profile",
  },
  {
    id: "accounts",
    to: "/settings/accounts",
  },
  {
    id: "account",
    to: "/settings/account",
    useAttention: () => {
      const { t } = useTranslation("settings");
      const me = useMe();
      return me?.email && !me.emailVerified ? t("home.attention.emailUnverified") : undefined;
    },
  },
  {
    id: "security",
    to: "/settings/security",
  },
  { id: "birthdate", to: "/settings/birthdate" },
  { id: "security-log", to: "/settings/security/log" },
  { id: "device-login", to: "/settings/security/device" },
  { id: "blocked", to: "/settings/privacy/blocked" },
  {
    id: "privacy",
    to: "/settings/privacy",
  },
  {
    id: "appearance",
    to: "/settings/appearance",
  },
  {
    id: "connections",
    to: "/settings/connections",
  },
  {
    id: "data",
    to: "/settings/data",
    useAttention: () => {
      const { t } = useTranslation("settings");
      return useMe()?.deletionScheduledAt ? t("home.attention.deletionScheduled") : undefined;
    },
  },
  // The operator's documents.
  { id: "terms", to: "/terms" },
  { id: "privacyPolicy", to: "/privacy" },
  { id: "rules", to: "/rules" },
] satisfies SettingsSection[];
