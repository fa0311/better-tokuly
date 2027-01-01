import i18n from "#/lib/i18n";
import type { ScreenEntry } from "#/seams/screens";

export default [
  { name: "accounts", options: () => ({ title: i18n.t("accounts:title") }) },
  { name: "settings/server", options: () => ({ title: i18n.t("settings:sections.server.title") }) },
  {
    name: "add-account",
    options: () => ({ title: i18n.t("accounts:addTitle"), presentation: "modal" }),
  },
  {
    name: "create-account",
    options: () => ({ title: i18n.t("accounts:create"), presentation: "modal" }),
  },
  {
    name: "add-account-reset",
    options: () => ({ title: i18n.t("auth:signIn.forgot"), presentation: "modal" }),
  },
] satisfies ScreenEntry[];
