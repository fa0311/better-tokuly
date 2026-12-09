import i18n from "#/lib/i18n";
import type { ScreenEntry } from "#/seams/screens";

export default [
  { name: "chat/[id]/index", options: () => ({ headerShown: false }) },
  { name: "chat/[id]/info", options: () => ({ title: i18n.t("chat:panel.info") }) },
  { name: "chat/calls", options: () => ({ title: i18n.t("chat:calls.history") }) },
  { name: "debug-ring", options: () => ({ title: "debug-ring" }) },
  {
    name: "new-chat",
    options: () => ({ title: i18n.t("mobile:chat.newChat"), presentation: "modal" }),
  },
] satisfies ScreenEntry[];
