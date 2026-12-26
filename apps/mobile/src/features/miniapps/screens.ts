import i18n from "#/lib/i18n";
import type { ScreenEntry } from "#/seams/screens";

export default [
  /** The mini app draws Tokuly's bar itself, with the mini app's name and menu. */
  { name: "miniapps/[id]", covers: true, options: () => ({ headerShown: false }) },
  { name: "miniapps/index" },
  {
    name: "miniapps/[id]/about",
    options: () => ({ title: i18n.t("mobile:miniApps.about.title") }),
  },
  { name: "pay/[id]", options: () => ({ title: i18n.t("wallet:appPayment.page.title") }) },
] satisfies ScreenEntry[];
