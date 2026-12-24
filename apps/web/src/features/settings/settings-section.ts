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
  { id: "birthdate", to: "/settings/birthdate", unlisted: true },
  { id: "security-log", to: "/settings/security/log", unlisted: true },
  { id: "device-login", to: "/settings/security/device", unlisted: true },
  { id: "blocked", to: "/settings/privacy/blocked", unlisted: true },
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
  // At the foot of the settings (`LegalLinks`).
  { id: "terms", to: "/terms", unlisted: true },
  { id: "privacyPolicy", to: "/privacy", unlisted: true },
  { id: "rules", to: "/rules", unlisted: true },
] satisfies SettingsSection[];
