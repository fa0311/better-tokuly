import i18n from "#/lib/i18n";
import type { ScreenEntry } from "#/seams/screens";

export default [
  { name: "settings/index" },
  // Titled by the group itself.
  { name: "settings/group/[id]", options: () => ({ title: i18n.t("common:nav.settings") }) },
  {
    name: "settings/profile",
    options: () => ({ title: i18n.t("settings:sections.profile.title") }),
  },
  {
    name: "settings/birthdate",
    options: () => ({ title: i18n.t("settings:birthdate.change.title") }),
  },
  {
    name: "settings/account",
    options: () => ({ title: i18n.t("settings:sections.account.title") }),
  },
  {
    name: "settings/privacy",
    options: () => ({ title: i18n.t("settings:sections.privacy.title") }),
  },
  {
    name: "settings/blocked",
    options: () => ({ title: i18n.t("settings:privacy.blocked.title") }),
  },
  {
    name: "settings/appearance",
    options: () => ({ title: i18n.t("settings:sections.appearance.title") }),
  },
  {
    name: "settings/theme",
    options: () => ({ title: i18n.t("themeEditor:title") }),
  },
  {
    name: "settings/data",
    options: () => ({ title: i18n.t("settings:sections.data.title") }),
  },
  {
    name: "settings/security",
    options: () => ({ title: i18n.t("settings:sections.security.title") }),
  },
  {
    name: "settings/profile-book",
    options: () => ({ title: i18n.t("profileBook:title") }),
  },
  {
    name: "settings/security-log",
    options: () => ({ title: i18n.t("settings:security.log.title") }),
  },
  {
    name: "settings/device-login",
    options: () => ({ title: i18n.t("settings:security.device.title") }),
  },
  {
    name: "settings/connected-apps",
    options: () => ({ title: i18n.t("connectedApps:title") }),
  },
  {
    name: "settings/connections",
    options: () => ({ title: i18n.t("settings:sections.connections.title") }),
  },
  {
    name: "settings/connection-callback",
    options: () => ({ title: i18n.t("settings:sections.connections.title") }),
  },
  {
    name: "settings/totp",
    options: () => ({
      title: i18n.t("settings:security.totp.setupTitle"),
      presentation: "modal",
    }),
  },
  { name: "licenses", options: () => ({ title: i18n.t("mobile:licenses.title") }) },
] satisfies ScreenEntry[];
