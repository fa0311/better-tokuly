import i18n from "#/lib/i18n";
import type { ScreenEntry } from "#/seams/screens";

export default [
  { name: "quest/index" },
  { name: "quest/ranking" },
  { name: "quest/settings", options: () => ({ title: i18n.t("quest:settings.title") }) },
  { name: "quest/streaks" },
  { name: "quest/badges/index" },
  // The badge's own name is its title (set by the screen once it is loaded).
  { name: "quest/badges/[key]", options: () => ({ title: i18n.t("quest:badge.title") }) },
] satisfies ScreenEntry[];
