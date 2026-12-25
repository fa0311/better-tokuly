import i18n from "#/lib/i18n";
import type { ScreenEntry } from "#/seams/screens";

const playerOptions = () => ({
  title: "",
  headerTransparent: true,
  // Every page's header has the page's ground, which would cover the short's top.
  headerStyle: { backgroundColor: "transparent" },
  headerTintColor: "#ffffff",
  contentStyle: { backgroundColor: "#000000" },
});

export default [
  { name: "shorts/watch", covers: true, options: playerOptions },
  { name: "shorts/shared/[id]", covers: true, options: playerOptions },
  { name: "shorts/tag/[tag]", options: () => ({ title: "" }) },
  { name: "shorts/tags", options: () => ({ title: i18n.t("shorts:tags.title") }) },
  { name: "shorts/sound/[id]", options: () => ({ title: i18n.t("shorts:sound.pageTitle") }) },
  {
    name: "shorts/new",
    options: () => ({ title: i18n.t("shorts:create.title"), presentation: "modal" }),
  },
  { name: "shorts/mine", options: () => ({ title: i18n.t("shorts:studio.title") }) },
  {
    name: "shorts/studio/analytics",
    options: () => ({ title: i18n.t("shorts:analytics.title") }),
  },
  { name: "shorts/studio/[id]", options: () => ({ title: i18n.t("shorts:edit.title") }) },
  { name: "shorts/saved", options: () => ({ title: i18n.t("shorts:saved.title") }) },
] satisfies ScreenEntry[];
