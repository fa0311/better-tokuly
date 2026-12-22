import i18n from "#/lib/i18n";
import type { ScreenEntry } from "#/seams/screens";

export default [
  { name: "live/index" },
  // The watch screen draws its own back button over the picture.
  { name: "live/[id]", options: () => ({ headerShown: false }) },
  { name: "live/gifts", options: () => ({ title: i18n.t("live:giftHistory.title") }) },
  { name: "live/clips/new", options: () => ({ title: i18n.t("live:clip.editorTitle") }) },
  { name: "studio/live/index" },
  { name: "studio/live/new", options: () => ({ title: i18n.t("live:form.newTitle") }) },
  { name: "studio/live/moderation", options: () => ({ title: i18n.t("live:moderation.title") }) },
  { name: "studio/live/overlays", options: () => ({ title: i18n.t("live:overlays.title") }) },
  // Titled by the screen.
  { name: "clip/[id]", options: () => ({ title: "" }) },
  { name: "studio/live/[id]/index", options: () => ({ title: i18n.t("live:studio.title") }) },
  { name: "studio/live/[id]/edit", options: () => ({ title: i18n.t("live:form.editTitle") }) },
  {
    name: "studio/live/[id]/analytics",
    options: () => ({ title: i18n.t("live:analytics.title") }),
  },
] satisfies ScreenEntry[];
