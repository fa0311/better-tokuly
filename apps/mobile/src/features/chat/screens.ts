import i18n from "#/lib/i18n";
import type { ScreenEntry } from "#/seams/screens";

export default [
  {
    name: "chat/[id]/index",
    covers: true,
    width: "own",
    beside: true,
    options: () => ({ headerShown: false }),
  },
  { name: "chat/[id]/info", options: () => ({ title: i18n.t("chat:panel.info") }) },
  { name: "chat/[id]/invites/index", options: () => ({ title: i18n.t("chat:invite.title") }) },
  { name: "chat/[id]/invites/[invite]", options: () => ({ title: i18n.t("chat:invite.title") }) },
  { name: "chat/[id]/media", options: () => ({ title: i18n.t("chat:panel.media") }) },
  { name: "chat/[id]/pins", options: () => ({ title: i18n.t("chat:panel.pinned") }) },
  { name: "chat/[id]/removed", options: () => ({ title: i18n.t("chat:invite.removed") }) },
  { name: "chat/[id]/requests", options: () => ({ title: i18n.t("chat:invite.requests") }) },
  {
    name: "chat/[id]/safety",
    covers: true,
    options: () => ({ title: i18n.t("mobile:safety.scan") }),
  },
  { name: "chat/[id]/search", options: () => ({ title: i18n.t("chat:panel.search") }) },
  { name: "chat/calls", options: () => ({ title: i18n.t("chat:calls.history") }) },
  { name: "chat/join/[code]", options: () => ({ title: i18n.t("chat:invite.title") }) },
  { name: "debug-ring", covers: true, options: () => ({ title: "debug-ring" }) },
  {
    name: "new-anonymous-group",
    options: () => ({ title: i18n.t("chat:anonymous.createTitle"), presentation: "modal" }),
  },
  {
    name: "new-chat",
    options: () => ({ title: i18n.t("chat:new.title"), presentation: "modal" }),
  },
  {
    name: "new-group",
    options: () => ({ title: i18n.t("chat:group.createTitle"), presentation: "modal" }),
  },
  {
    name: "new-secret-group",
    options: () => ({ title: i18n.t("chat:secret.group.createTitle"), presentation: "modal" }),
  },
  { name: "settings/chat-ai", options: () => ({ title: i18n.t("chat:aiSettings.title") }) },
  {
    name: "settings/chat-ai-memory",
    options: () => ({ title: i18n.t("chat:bot.memory.title") }),
  },
  {
    name: "share-chat",
    options: () => ({ title: i18n.t("chat:share.title"), presentation: "modal" }),
  },
] satisfies ScreenEntry[];
