import { useTranslation } from "#/lib/use-translation";
import type { SettingsSection } from "#/seams/settings";
import { useHeldCount } from "./api";

/** The row of `/settings` that leads to comment moderation: held comments, rules, blocked words. */
export default {
  id: "comments",
  to: "/settings/comments",
  useAttention: () => {
    const { t } = useTranslation("comments");
    const held = useHeldCount().data ?? 0;
    return held > 0 ? t("settingsRow.held", { count: held }) : undefined;
  },
} satisfies SettingsSection;
