import i18n from "#/lib/i18n";
import type { ScreenEntry } from "#/seams/screens";

export default [
  // Titled by the screen.
  { name: "bookmarks" },
  { name: "collections/index", options: () => ({ title: "" }) },
  { name: "collections/[id]", options: () => ({ title: "" }) },
  {
    name: "settings/reactions",
    options: () => ({ title: i18n.t("engagement:reactionSettings.title") }),
  },
] satisfies ScreenEntry[];
