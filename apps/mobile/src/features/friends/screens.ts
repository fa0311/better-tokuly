import i18n from "#/lib/i18n";
import type { ScreenEntry } from "#/seams/screens";

export default [
  { name: "friends/index" },
  // Titled by the screen.
  { name: "friends/follow-requests", options: () => ({ title: "" }) },
  {
    name: "add-friend",
    options: () => ({ title: i18n.t("mobile:friends.addTitle"), presentation: "modal" }),
  },
  { name: "scan-friend", options: () => ({ title: i18n.t("mobile:friends.scanTitle") }) },
  { name: "invite/[code]", options: () => ({ title: "" }) },
  // Titled by the screen with the person's name.
  { name: "u/[handle]/follows", options: () => ({ title: "" }) },
] satisfies ScreenEntry[];
