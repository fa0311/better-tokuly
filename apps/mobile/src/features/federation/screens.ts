import i18n from "#/lib/i18n";
import type { ScreenEntry } from "#/seams/screens";

export default [
  { name: "settings/federation", options: () => ({ title: i18n.t("federation:title") }) },
  { name: "settings/move", options: () => ({ title: i18n.t("federation:move.title") }) },
  { name: "fediverse/[address]", options: () => ({ title: i18n.t("federation:account.title") }) },
] satisfies ScreenEntry[];
