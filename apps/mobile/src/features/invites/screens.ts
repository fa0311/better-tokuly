import i18n from "#/lib/i18n";
import type { ScreenEntry } from "#/seams/screens";

export default [
  { name: "room-invite/[code]", options: () => ({ title: i18n.t("invites:landing.title") }) },
] satisfies ScreenEntry[];
