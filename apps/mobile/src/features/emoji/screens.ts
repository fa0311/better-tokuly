import i18n from "#/lib/i18n";
import type { ScreenEntry } from "#/seams/screens";

export default [
  { name: "emoji/index" },
  { name: "emoji/[name]", options: () => ({ title: i18n.t("emoji:title") }) },
  { name: "emoji/new-emoji", options: () => ({ title: i18n.t("emoji:submit.title") }) },
  // Titled by the navigation: the creator studio's 絵文字.
  { name: "emoji/submissions/index" },
  {
    name: "emoji/submissions/[emojiId]",
    options: () => ({ title: i18n.t("emoji:submissions.editTitle") }),
  },
] satisfies ScreenEntry[];
