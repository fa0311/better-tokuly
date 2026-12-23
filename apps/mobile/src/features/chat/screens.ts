import i18n from "#/lib/i18n";
import type { ScreenEntry } from "#/seams/screens";

export default [
  { name: "chat/[id]/index", options: () => ({ headerShown: false }) },
  { name: "chat/[id]/info", options: () => ({ title: i18n.t("chat:panel.info") }) },
  { name: "chat/[id]/media", options: () => ({ title: i18n.t("chat:panel.media") }) },
  { name: "chat/[id]/pins", options: () => ({ title: i18n.t("chat:panel.pinned") }) },
  { name: "chat/[id]/search", options: () => ({ title: i18n.t("chat:panel.search") }) },
  { name: "chat/calls", options: () => ({ title: i18n.t("chat:calls.history") }) },
  { name: "debug-ring", options: () => ({ title: "debug-ring" }) },
  {
    name: "new-chat",
    options: () => ({ title: i18n.t("chat:new.title"), presentation: "modal" }),
  },
  {
    name: "new-group",
    options: () => ({ title: i18n.t("chat:group.createTitle"), presentation: "modal" }),
  },
  { name: "settings/chat-ai", options: () => ({ title: i18n.t("chat:aiSettings.title") }) },
  {
    name: "share-chat",
    options: () => ({ title: i18n.t("chat:share.title"), presentation: "modal" }),
  },
] satisfies ScreenEntry[];
