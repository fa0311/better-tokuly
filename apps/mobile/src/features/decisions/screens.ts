import i18n from "#/lib/i18n";
import type { ScreenEntry } from "#/seams/screens";

const options = () => ({ title: i18n.t("decisions:title") });

export default [
  { name: "decisions/index", options },
  { name: "decisions/[decisionId]", options },
] satisfies ScreenEntry[];
