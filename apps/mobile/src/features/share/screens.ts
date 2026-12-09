import i18n from "#/lib/i18n";
import type { ScreenEntry } from "#/seams/screens";

export default [
  {
    name: "share",
    options: () => ({ title: i18n.t("mobile:shareIn.title"), presentation: "modal" }),
  },
] satisfies ScreenEntry[];
