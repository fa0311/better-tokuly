import i18n from "#/lib/i18n";
import type { ScreenEntry } from "#/seams/screens";

export default [
  { name: "settings/comments", options: () => ({ title: i18n.t("comments:moderation.title") }) },
] satisfies ScreenEntry[];
