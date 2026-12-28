import i18n from "#/lib/i18n";
import type { ScreenEntry } from "#/seams/screens";

export default [
  { name: "communities" },
  // The community's own name is its title (set by the screen once it is loaded).
  { name: "g/[handle]/index", options: () => ({ title: i18n.t("community:title") }) },
  { name: "g/[handle]/t/[id]", options: () => ({ title: "" }) },
  { name: "g/[handle]/members", options: () => ({ title: i18n.t("community:tabs.members") }) },
  { name: "g/[handle]/manage/index", options: () => ({ title: i18n.t("community:manage.title") }) },
  // The section's own name is its title (set by the screen).
  {
    name: "g/[handle]/manage/[section]",
    options: () => ({ title: i18n.t("community:manage.title") }),
  },
  { name: "g/[handle]/events", options: () => ({ title: i18n.t("community:event.title") }) },
  { name: "g/[handle]/e/[id]", options: () => ({ title: i18n.t("community:event.title") }) },
  {
    name: "g/[handle]/new-event",
    options: () => ({ title: i18n.t("community:event.create"), presentation: "modal" }),
  },
  {
    name: "g/[handle]/edit-event/[id]",
    options: () => ({ title: i18n.t("community:event.form.editTitle"), presentation: "modal" }),
  },
  {
    name: "g/[handle]/new",
    options: () => ({ title: i18n.t("community:compose.threadTitle"), presentation: "modal" }),
  },
  {
    name: "new-community",
    options: () => ({ title: i18n.t("community:create.title"), presentation: "modal" }),
  },
  {
    name: "share-thread",
    options: () => ({ title: i18n.t("community:shareTo.pick"), presentation: "modal" }),
  },
  { name: "g/join/[code]", options: () => ({ title: i18n.t("community:invite.action") }) },
] satisfies ScreenEntry[];
