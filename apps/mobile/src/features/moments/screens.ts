import i18n from "#/lib/i18n";
import type { ScreenEntry } from "#/seams/screens";

export default [
  { name: "moments/index", covers: true },
  { name: "moments/calendar", options: () => ({ title: i18n.t("moments:calendar.title") }) },
  { name: "moments/friends/index", options: () => ({ title: i18n.t("moments:today.friends") }) },
  { name: "moments/recap", options: () => ({ title: i18n.t("moments:recap.title") }) },
  { name: "moments/settings", options: () => ({ title: i18n.t("moments:settings.title") }) },
  { name: "moments/library", options: () => ({ title: i18n.t("moments:library.title") }) },
  {
    name: "moments/friends/[momentId]",
    options: () => ({ title: i18n.t("moments:today.friends") }),
  },
  { name: "vlog/index", options: () => ({ title: i18n.t("moments:vlog.title") }) },
  {
    name: "vlog/new",
    covers: true,
    options: () => ({ title: i18n.t("moments:vlog.review.title") }),
  },
  { name: "vlog/[id]", options: () => ({ title: i18n.t("moments:vlog.title") }) },
] satisfies ScreenEntry[];
