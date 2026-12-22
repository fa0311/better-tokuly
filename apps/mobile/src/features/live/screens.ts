import i18n from "#/lib/i18n";
import type { ScreenEntry } from "#/seams/screens";

export default [
  { name: "live/index" },
  // The watch screen draws its own back button over the picture.
  { name: "live/[id]", options: () => ({ headerShown: false }) },
  { name: "live/gifts", options: () => ({ title: i18n.t("live:giftHistory.title") }) },
  { name: "live/clips/new", options: () => ({ title: i18n.t("live:clip.editorTitle") }) },
  { name: "live/studio/new", options: () => ({ title: i18n.t("live:form.newTitle") }) },
  // Titled by the screen.
  { name: "clip/[id]", options: () => ({ title: "" }) },
  { name: "live/studio/[id]", options: () => ({ title: i18n.t("live:studio.title") }) },
] satisfies ScreenEntry[];
