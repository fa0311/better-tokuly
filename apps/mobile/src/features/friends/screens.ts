import i18n from "#/lib/i18n";
import type { ScreenEntry } from "#/seams/screens";

export default [
  { name: "friends/index" },
  // Titled by the screen.
  { name: "friends/follow-requests", options: () => ({ title: "" }) },
  { name: "settings/follows", options: () => ({ title: i18n.t("follows:settings.title") }) },
  {
    name: "add-friend",
    options: () => ({ title: i18n.t("mobile:friends.addTitle"), presentation: "modal" }),
  },
  // Titled by the navigation's name for it (シェア先・親しいともだち).
  { name: "circles/index" },
  // Titled by the screen with the circle's name.
  { name: "circles/[id]", options: () => ({ title: "" }) },
  { name: "scan-friend", covers: true, options: () => ({ title: i18n.t("friends:scan.title") }) },
  { name: "invite/[code]", options: () => ({ title: "" }) },
  // Titled by the screen with the person's name.
  { name: "u/[handle]/follows", options: () => ({ title: "" }) },
] satisfies ScreenEntry[];
