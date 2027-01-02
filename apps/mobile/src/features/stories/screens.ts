import { STAGE_SCREEN } from "#/components/stage";
import i18n from "#/lib/i18n";
import type { ScreenEntry } from "#/seams/screens";

const viewerOptions = () =>
  ({ headerShown: false, presentation: "fullScreenModal", animation: "fade" }) as const;
const playerOptions = () => ({ ...viewerOptions(), ...STAGE_SCREEN });

export default [
  { name: "stories/of/[userId]", options: playerOptions },
  { name: "stories/archive/[storyId]", options: playerOptions },
  // A page as any other until it plays (`LinkedStoryViewerScreen`).
  { name: "stories/[storyId]", options: viewerOptions },
  { name: "stories/highlight/[highlightId]", options: playerOptions },
  // A list of vlogs plays as what was posted today does.
  { name: "vlog/play", options: playerOptions },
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
