import i18n from "#/lib/i18n";
import type { ScreenEntry } from "#/seams/screens";

export default [
  {
    name: "stories/[userId]",
    options: () => ({ headerShown: false, presentation: "fullScreenModal", animation: "fade" }),
  },
  {
    name: "stories/archive/[storyId]",
    options: () => ({ headerShown: false, presentation: "fullScreenModal", animation: "fade" }),
  },
  {
    name: "stories/story/[storyId]",
    options: () => ({ headerShown: false, presentation: "fullScreenModal", animation: "fade" }),
  },
  {
    name: "stories/highlight/[highlightId]",
    options: () => ({ headerShown: false, presentation: "fullScreenModal", animation: "fade" }),
  },
  { name: "stories/archive/index", options: () => ({ title: i18n.t("stories:archive.title") }) },
  {
    name: "stories/highlights/index",
    options: () => ({ title: i18n.t("stories:highlights.manageTitle") }),
  },
  {
    name: "stories/highlights/edit",
    options: () => ({ title: i18n.t("stories:highlights.createTitle"), presentation: "modal" }),
  },
  {
    name: "stories/new",
    options: () => ({ title: i18n.t("stories:create.title"), presentation: "modal" }),
  },
] satisfies ScreenEntry[];
