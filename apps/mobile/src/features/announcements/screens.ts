import i18n from "#/lib/i18n";
import type { ScreenEntry } from "#/seams/screens";

export default [
  // A page of the navigation: its title is the navigation's (お知らせ).
  { name: "announcements/index", width: "medium" },
  {
    name: "announcements/[announcementId]",
    options: () => ({ title: i18n.t("announcements:title") }),
  },
] satisfies ScreenEntry[];
