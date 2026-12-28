import i18n from "#/lib/i18n";
import type { ScreenEntry } from "#/seams/screens";

export default [
  { name: "lookback/index" },
  { name: "recap/index" },
  { name: "lookback/[date]", options: () => ({ title: i18n.t("lookback:title") }) },
] satisfies ScreenEntry[];
