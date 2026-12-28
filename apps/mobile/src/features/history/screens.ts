import i18n from "#/lib/i18n";
import type { ScreenEntry } from "#/seams/screens";

export default [
  { name: "history/index" },
  {
    name: "history/delete",
    options: () => ({ title: i18n.t("history:delete.title"), presentation: "modal" }),
  },
] satisfies ScreenEntry[];
