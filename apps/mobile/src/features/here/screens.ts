import i18n from "#/lib/i18n";
import type { ScreenEntry } from "#/seams/screens";

export default [
  { name: "here", options: () => ({ title: i18n.t("places:here.title"), presentation: "modal" }) },
] satisfies ScreenEntry[];
