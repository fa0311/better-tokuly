import i18n from "#/lib/i18n";
import type { ScreenEntry } from "#/seams/screens";

export default [
  { name: "watch/index", width: "wide" },
  // The video's own title is under the player; the header stays short.
  { name: "watch/[videoId]", options: () => ({ title: "" }) },
  { name: "watch/library", options: () => ({ title: i18n.t("video:app.library") }) },
  { name: "watch/history" },
  { name: "watch/channels" },
  { name: "studio/index" },
  { name: "studio/analytics", options: () => ({ title: i18n.t("video:studio.analytics.title") }) },
  {
    name: "studio/channels/new",
    options: () => ({ title: i18n.t("video:studio.channel.newTitle") }),
  },
  {
    name: "studio/channels/[id]",
    options: () => ({ title: i18n.t("video:studio.channel.editTitle") }),
  },
  { name: "studio/upload", options: () => ({ title: i18n.t("video:studio.upload.title") }) },
  {
    name: "studio/videos/[videoId]",
    options: () => ({ title: i18n.t("video:studio.editor.pageTitle") }),
  },
  // Channel and playlist screens set their name once it has loaded.
  { name: "c/[handle]", options: () => ({ headerShown: false }) },
  { name: "playlist/[id]", options: () => ({ title: "" }) },
  { name: "party/[code]", covers: true, options: () => ({ title: i18n.t("video:party.title") }) },
] satisfies ScreenEntry[];
